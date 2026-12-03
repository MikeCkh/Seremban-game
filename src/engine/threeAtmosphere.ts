import * as THREE from 'three';

export interface SharedShaderUniforms {
  uTime: { value: number };
  uWindStrength: { value: number };
  uSunDir: { value: THREE.Vector3 };
}

export interface SkyDome3D {
  mesh: THREE.Mesh;
  update: (params: {
    center: THREE.Vector3;
    timeSec: number;
    sunDir: THREE.Vector3;
    zenithColor: THREE.Color;
    horizonColor: THREE.Color;
    sunColor: THREE.Color;
    cloudDensity: number;
    nightFactor: number;
    lightningFlash: number;
    visible: boolean;
  }) => void;
  dispose: () => void;
}

export function createSkyDome3D(): SkyDome3D {
  const geo = new THREE.SphereGeometry(250, 44, 24);
  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.65, 0.45).normalize() },
    uZenithColor: { value: new THREE.Color(0x2563eb) },
    uHorizonColor: { value: new THREE.Color(0x93c5fd) },
    uSunColor: { value: new THREE.Color(0xfff4d6) },
    uCloudDensity: { value: 0.34 },
    uNightFactor: { value: 0.0 },
    uLightning: { value: 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform float uCloudDensity;
      uniform float uNightFactor;
      uniform float uLightning;

      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += amp * noise2(p);
          p = rot * p * 2.04;
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, -0.15, 1.0);
        float hBlend = pow(1.0 - clamp(elev, 0.0, 1.0), 2.15);

        // Smooth Rayleigh sky dome gradient
        vec3 sky = mix(uZenithColor, uHorizonColor, hBlend);

        // Sun disc + Mie atmospheric scattering corona
        vec3 sunDir = normalize(uSunDir);
        float sunCos = max(dot(dir, sunDir), 0.0);
        float mieHalo = pow(sunCos, 7.0) * 0.16 + pow(sunCos, 48.0) * 0.26;
        float sunDisc = smoothstep(0.9987, 0.9997, sunCos) * 1.45;
        float dayMask = 1.0 - smoothstep(0.35, 0.85, uNightFactor);
        sky += uSunColor * (mieHalo + sunDisc) * dayMask * (1.0 - clamp(uCloudDensity * 0.65, 0.0, 0.65));

        // Nocturnal starfield & moon glow
        if (uNightFactor > 0.02 && elev > 0.02) {
          vec2 starGrid = floor((dir.xz / (elev + 0.38)) * 95.0);
          float sSeed = hash21(starGrid);
          float star = smoothstep(0.991, 0.999, sSeed);
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + sSeed * 50.0);
          float starMask = smoothstep(0.04, 0.28, elev) * uNightFactor * (1.0 - uCloudDensity * 0.8);
          sky += vec3(0.85, 0.92, 1.0) * star * twinkle * starMask * 1.1;

          vec3 moonDir = normalize(vec3(-0.42, 0.72, 0.35));
          float moonCos = max(dot(dir, moonDir), 0.0);
          float moonDisc = smoothstep(0.9988, 0.9995, moonCos) * 1.35;
          float moonHalo = pow(moonCos, 32.0) * 0.24;
          sky += vec3(0.8, 0.88, 1.0) * (moonDisc + moonHalo) * uNightFactor;
        }

        // Drifting volumetric-style tropical FBM clouds
        if (elev > 0.02) {
          vec2 cloudUv = dir.xz / (elev + 0.22) * 1.45;
          cloudUv += vec2(uTime * 0.012, uTime * 0.005);
          float cNoise = fbm(cloudUv);
          float thresh = mix(0.66, 0.36, clamp(uCloudDensity, 0.0, 1.0));
          float cloudMask = smoothstep(thresh, thresh + 0.24, cNoise) * smoothstep(0.02, 0.2, elev);

          vec3 cloudLit = mix(vec3(0.9, 0.92, 0.95), uSunColor * 0.92, 0.32);
          cloudLit = mix(cloudLit, uHorizonColor * 0.65, clamp((uCloudDensity - 0.35) * 1.3, 0.0, 0.85));
          cloudLit = mix(cloudLit, vec3(0.15, 0.21, 0.32), uNightFactor * 0.84);
          cloudLit += vec3(0.7, 0.82, 1.0) * uLightning * 0.85;

          sky = mix(sky, cloudLit, cloudMask * 0.82);
        }

        // Seamless lower-hemisphere fog match
        if (dir.y < 0.0) {
          sky = mix(sky, uHorizonColor, smoothstep(0.0, -0.15, dir.y));
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  return {
    mesh,
    update: (params) => {
      mesh.visible = params.visible;
      if (!params.visible) return;
      mesh.position.copy(params.center);
      uniforms.uTime.value = params.timeSec;
      uniforms.uSunDir.value.copy(params.sunDir).normalize();
      uniforms.uZenithColor.value.copy(params.zenithColor);
      uniforms.uHorizonColor.value.copy(params.horizonColor);
      uniforms.uSunColor.value.copy(params.sunColor);
      uniforms.uCloudDensity.value = params.cloudDensity;
      uniforms.uNightFactor.value = params.nightFactor;
      uniforms.uLightning.value = params.lightningFlash;
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Enhances a MeshPhysicalMaterial with animated world-space dual-wave capillary water ripples
 * and subtle Fresnel shimmer, compatible with both instanced outdoor tiles and single indoor ponds.
 */
export function applyWaterShader(
  mat: THREE.MeshPhysicalMaterial,
  sharedUniforms: SharedShaderUniforms
): void {
  mat.customProgramCacheKey = () => 'aaa-water-ripples-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedUniforms.uTime;
    shader.uniforms.uWindStrength = sharedUniforms.uWindStrength;

    shader.vertexShader =
      /* glsl */ `
      varying vec3 vWaterWorldPos;
      varying vec3 vWaterTangentX;
      varying vec3 vWaterTangentZ;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      /* glsl */ `
      #include <project_vertex>
      vec4 wPos = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wPos = instanceMatrix * wPos;
      #endif
      vWaterWorldPos = (modelMatrix * wPos).xyz;
      vWaterTangentX = normalize(normalMatrix * vec3(1.0, 0.0, 0.0));
      vWaterTangentZ = normalize(normalMatrix * vec3(0.0, 0.0, 1.0));
      `
    );

    shader.fragmentShader =
      /* glsl */ `
      uniform float uTime;
      uniform float uWindStrength;
      varying vec3 vWaterWorldPos;
      varying vec3 vWaterTangentX;
      varying vec3 vWaterTangentZ;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      /* glsl */ `
      #include <normal_fragment_maps>
      float wAmp = 0.055 + uWindStrength * 0.045;
      float t = uTime * (1.25 + uWindStrength * 0.65);
      float p1 = vWaterWorldPos.x * 2.9 + vWaterWorldPos.z * 2.1 + t * 1.4;
      float p2 = vWaterWorldPos.x * -3.7 + vWaterWorldPos.z * 4.3 - t * 1.75;
      float p3 = vWaterWorldPos.x * 7.2 + vWaterWorldPos.z * -6.4 + t * 2.2;
      float slopeX = cos(p1) * 0.45 + cos(p2) * -0.35 + cos(p3) * 0.2;
      float slopeZ = cos(p1) * 0.35 + cos(p2) * 0.42 + cos(p3) * -0.22;
      normal = normalize(normal + (vWaterTangentX * slopeX + vWaterTangentZ * slopeZ) * wAmp);
      `
    );
  };
}

/**
 * Adds organic tropical wind sway to foliage instanced meshes while keeping trunks grounded.
 */
export function applyWindSwayShader(
  mat: THREE.MeshStandardMaterial,
  sharedUniforms: SharedShaderUniforms,
  swayAmplitude = 0.08
): void {
  mat.customProgramCacheKey = () => `aaa-foliage-wind-${swayAmplitude.toFixed(2)}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedUniforms.uTime;
    shader.uniforms.uWindStrength = sharedUniforms.uWindStrength;

    shader.vertexShader =
      /* glsl */ `
      uniform float uTime;
      uniform float uWindStrength;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      /* glsl */ `
      #include <begin_vertex>
      vec4 instOrigin = vec4(0.0, 0.0, 0.0, 1.0);
      #ifdef USE_INSTANCING
        instOrigin = instanceMatrix * instOrigin;
      #endif
      float phase = instOrigin.x * 0.41 + instOrigin.z * 0.57;
      float heightFactor = smoothstep(-0.35, 0.65, position.y);
      float gust = 1.0 + uWindStrength * 1.65;
      float amp = ${swayAmplitude.toFixed(4)} * heightFactor * gust;
      transformed.x += sin(uTime * 1.75 + phase + position.y * 1.4) * amp;
      transformed.z += cos(uTime * 1.35 + phase * 1.2 + position.x) * amp * 0.72;
      `
    );
  };
}
