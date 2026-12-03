import * as THREE from 'three';

export interface LightingSample {
  ambientColor: THREE.Color;
  ambientIntensity: number;
  sunColor: THREE.Color;
  keyIntensity: number;
  hemiSkyColor: THREE.Color;
  hemiGroundColor: THREE.Color;
  hemiIntensity: number;
  skyColor: THREE.Color;
  rimColor: THREE.Color;
  rimIntensity: number;
  colorTempKelvin: number;
  sunDirX: number;
  sunDirY: number;
  sunDirZ: number;
}

interface LightingKeyframe {
  minutes: number;
  kelvin: number;
  ambientHex: number;
  ambientIntensity: number;
  sunHex: number;
  keyIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  skyHex: number;
  rimHex: number;
  rimIntensity: number;
}

const KEYFRAMES: LightingKeyframe[] = [
  // 00:00 — Deep Cool Blue Night
  {
    minutes: 0,
    kelvin: 9500,
    ambientHex: 0x3b63a8,
    ambientIntensity: 0.25,
    sunHex: 0x7fb3ff,
    keyIntensity: 0.36,
    hemiSkyHex: 0x224488,
    hemiGroundHex: 0x0e1812,
    hemiIntensity: 0.32,
    skyHex: 0x0b1326,
    rimHex: 0x60a5fa,
    rimIntensity: 0.24,
  },
  // 05:00 — Pre-Dawn Indigo Mist
  {
    minutes: 300,
    kelvin: 7600,
    ambientHex: 0x5c73b8,
    ambientIntensity: 0.29,
    sunHex: 0x93b4f5,
    keyIntensity: 0.42,
    hemiSkyHex: 0x354d8f,
    hemiGroundHex: 0x162218,
    hemiIntensity: 0.38,
    skyHex: 0x1c2845,
    rimHex: 0x818cf8,
    rimIntensity: 0.26,
  },
  // 06:15 — Warm Orange Dawn Sunrise
  {
    minutes: 375,
    kelvin: 2700,
    ambientHex: 0xf59e56,
    ambientIntensity: 0.48,
    sunHex: 0xffb36b,
    keyIntensity: 0.92,
    hemiSkyHex: 0xfdba74,
    hemiGroundHex: 0x3b4d2b,
    hemiIntensity: 0.58,
    skyHex: 0xf7a463,
    rimHex: 0xfb923c,
    rimIntensity: 0.34,
  },
  // 07:45 — Golden Morning Breeze
  {
    minutes: 465,
    kelvin: 4400,
    ambientHex: 0xffdfb8,
    ambientIntensity: 0.62,
    sunHex: 0xffecd1,
    keyIntensity: 1.28,
    hemiSkyHex: 0xbae6fd,
    hemiGroundHex: 0x3f6e34,
    hemiIntensity: 0.72,
    skyHex: 0x9bd2ea,
    rimHex: 0xfde68a,
    rimIntensity: 0.36,
  },
  // 10:30 — Bright Morning Sunlight
  {
    minutes: 630,
    kelvin: 5800,
    ambientHex: 0xfff8ed,
    ambientIntensity: 0.74,
    sunHex: 0xfff6e0,
    keyIntensity: 1.48,
    hemiSkyHex: 0xcbe8ff,
    hemiGroundHex: 0x3b6e35,
    hemiIntensity: 0.82,
    skyHex: 0x8ecae6,
    rimHex: 0x93c5fd,
    rimIntensity: 0.38,
  },
  // 12:45 — Full Brightness Midday Peak
  {
    minutes: 765,
    kelvin: 6200,
    ambientHex: 0xffffff,
    ambientIntensity: 0.82,
    sunHex: 0xfffaf0,
    keyIntensity: 1.56,
    hemiSkyHex: 0xd9f0ff,
    hemiGroundHex: 0x3c7036,
    hemiIntensity: 0.86,
    skyHex: 0x87cbe8,
    rimHex: 0xbae6fd,
    rimIntensity: 0.38,
  },
  // 16:30 — Late Afternoon Warmth
  {
    minutes: 990,
    kelvin: 4900,
    ambientHex: 0xffebd1,
    ambientIntensity: 0.68,
    sunHex: 0xffe4bd,
    keyIntensity: 1.36,
    hemiSkyHex: 0xc4e2fa,
    hemiGroundHex: 0x3a6431,
    hemiIntensity: 0.76,
    skyHex: 0x93c5e0,
    rimHex: 0xfdba74,
    rimIntensity: 0.36,
  },
  // 18:15 — Warm Orange Senja Dusk
  {
    minutes: 1095,
    kelvin: 2350,
    ambientHex: 0xf97c38,
    ambientIntensity: 0.46,
    sunHex: 0xfb923c,
    keyIntensity: 0.9,
    hemiSkyHex: 0xfd9b52,
    hemiGroundHex: 0x2d2c1e,
    hemiIntensity: 0.55,
    skyHex: 0xeb6e2f,
    rimHex: 0xf97316,
    rimIntensity: 0.36,
  },
  // 19:20 — Evening Twilight Cooling
  {
    minutes: 1160,
    kelvin: 6800,
    ambientHex: 0x6274b8,
    ambientIntensity: 0.32,
    sunHex: 0x93b4f5,
    keyIntensity: 0.48,
    hemiSkyHex: 0x2c478a,
    hemiGroundHex: 0x152017,
    hemiIntensity: 0.38,
    skyHex: 0x1a2642,
    rimHex: 0x60a5fa,
    rimIntensity: 0.28,
  },
  // 20:30 — Cool Blue Night
  {
    minutes: 1230,
    kelvin: 9500,
    ambientHex: 0x3b63a8,
    ambientIntensity: 0.25,
    sunHex: 0x7fb3ff,
    keyIntensity: 0.36,
    hemiSkyHex: 0x224488,
    hemiGroundHex: 0x0e1812,
    hemiIntensity: 0.32,
    skyHex: 0x0b1326,
    rimHex: 0x60a5fa,
    rimIntensity: 0.24,
  },
  // 24:00 — Wrap back to Midnight
  {
    minutes: 1440,
    kelvin: 9500,
    ambientHex: 0x3b63a8,
    ambientIntensity: 0.25,
    sunHex: 0x7fb3ff,
    keyIntensity: 0.36,
    hemiSkyHex: 0x224488,
    hemiGroundHex: 0x0e1812,
    hemiIntensity: 0.32,
    skyHex: 0x0b1326,
    rimHex: 0x60a5fa,
    rimIntensity: 0.24,
  },
];

const _colA = new THREE.Color();
const _colB = new THREE.Color();

export function createLightingSample(): LightingSample {
  return {
    ambientColor: new THREE.Color(0xffffff),
    ambientIntensity: 0.75,
    sunColor: new THREE.Color(0xfff5db),
    keyIntensity: 1.5,
    hemiSkyColor: new THREE.Color(0xcbe8ff),
    hemiGroundColor: new THREE.Color(0x3b6e35),
    hemiIntensity: 0.82,
    skyColor: new THREE.Color(0x8ecae6),
    rimColor: new THREE.Color(0x93c5fd),
    rimIntensity: 0.38,
    colorTempKelvin: 6000,
    sunDirX: 18,
    sunDirY: 28,
    sunDirZ: 16,
  };
}

/**
 * Computes smooth time-of-day ambient intensity, color temperature (Kelvin + tinted RGB),
 * directional sun arc, hemisphere fill, and sky backdrop from `gameState.minutes` (0..1440).
 * Zero allocations per call when reusing a LightingSample buffer.
 */
export function evaluateTimeOfDayLighting(minutes: number, out: LightingSample): LightingSample {
  const m = ((minutes % 1440) + 1440) % 1440;

  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (m >= KEYFRAMES[i].minutes && m <= KEYFRAMES[i + 1].minutes) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(1, k1.minutes - k0.minutes);
  const rawT = THREE.MathUtils.clamp((m - k0.minutes) / span, 0, 1);
  // Smoothstep easing for gradual twilight & dawn transitions
  const t = rawT * rawT * (3 - 2 * rawT);

  const lerpHex = (dest: THREE.Color, hexA: number, hexB: number) => {
    _colA.setHex(hexA);
    _colB.setHex(hexB);
    dest.copy(_colA).lerp(_colB, t);
  };

  lerpHex(out.ambientColor, k0.ambientHex, k1.ambientHex);
  lerpHex(out.sunColor, k0.sunHex, k1.sunHex);
  lerpHex(out.hemiSkyColor, k0.hemiSkyHex, k1.hemiSkyHex);
  lerpHex(out.hemiGroundColor, k0.hemiGroundHex, k1.hemiGroundHex);
  lerpHex(out.skyColor, k0.skyHex, k1.skyHex);
  lerpHex(out.rimColor, k0.rimHex, k1.rimHex);

  out.ambientIntensity = THREE.MathUtils.lerp(k0.ambientIntensity, k1.ambientIntensity, t);
  out.keyIntensity = THREE.MathUtils.lerp(k0.keyIntensity, k1.keyIntensity, t);
  out.hemiIntensity = THREE.MathUtils.lerp(k0.hemiIntensity, k1.hemiIntensity, t);
  out.rimIntensity = THREE.MathUtils.lerp(k0.rimIntensity, k1.rimIntensity, t);
  out.colorTempKelvin = Math.round(THREE.MathUtils.lerp(k0.kelvin, k1.kelvin, t));

  // Gentle east-to-west sun/moon directional offset based on minutes
  const hour = m / 60;
  if (hour >= 5.5 && hour <= 19.2) {
    const dayArc = (hour - 5.5) / (19.2 - 5.5); // 0 dawn -> 0.5 noon -> 1 dusk
    const angle = dayArc * Math.PI; // 0..PI
    out.sunDirX = Math.cos(angle) * 24;
    out.sunDirY = 14 + Math.sin(angle) * 18;
    out.sunDirZ = 14 + Math.sin(angle) * 4;
  } else {
    // Soft elevated moonlight angle
    out.sunDirX = -16;
    out.sunDirY = 26;
    out.sunDirZ = 15;
  }

  return out;
}
