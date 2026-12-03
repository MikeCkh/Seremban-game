import * as THREE from 'three';
import { getActivePasarMalam } from '../data/pasarMalam';
import { PasarMalamEventDef } from '../types/game';

function makeStripedCanopyTexture(
  colorA: string,
  colorB: string,
  stripeCount = 8
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const sw = c.width / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * sw, 0, Math.ceil(sw), c.height);
  }
  // Subtle woven canvas grain & stitched valence trim
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(0, c.height - 6, c.width, 6);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function makeBazaarBannerTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 56);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PASAR MALAM', 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class PasarMalam3DSystem {
  public readonly group = new THREE.Group();

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private readonly fairyBulbs: THREE.Mesh[] = [];
  private readonly bulbMats: THREE.MeshStandardMaterial[] = [];
  private readonly pointLights: THREE.PointLight[] = [];
  private readonly vendorGroup = new THREE.Group();
  private readonly vendorRightArm = new THREE.Group();

  private readonly steamGeo: THREE.BufferGeometry;
  private readonly steamMat: THREE.PointsMaterial;
  private readonly steamPoints: THREE.Points;
  private readonly steamCount = 34;

  private activeEvent: PasarMalamEventDef | null = null;
  private lastNear = false;

  constructor() {
    this.group.visible = false;

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      this.textures.push(t);
      return t;
    };

    const redStripes = trackTex(makeStripedCanopyTexture('#dc2626', '#fef3c7', 8));
    const emeraldStripes = trackTex(makeStripedCanopyTexture('#059669', '#fde68a', 8));
    const bannerTex = trackTex(makeBazaarBannerTexture());

    const poleMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.78 })
    );
    const woodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85, metalness: 0.04 })
    );
    const tableClothMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88, metalness: 0.0 })
    );
    const stainlessMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 })
    );
    const coalGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7c2d12,
        emissive: 0xf97316,
        emissiveIntensity: 1.4,
        roughness: 0.7,
      })
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.8 })
    );
    const katiraMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.45,
        roughness: 0.2,
      })
    );
    const jagungMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.4,
        roughness: 0.2,
      })
    );
    const redCanopyMat = trackMat(
      new THREE.MeshStandardMaterial({ map: redStripes, roughness: 0.82, metalness: 0.02 })
    );
    const emeraldCanopyMat = trackMat(
      new THREE.MeshStandardMaterial({ map: emeraldStripes, roughness: 0.82, metalness: 0.02 })
    );
    const bannerMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: bannerTex,
        emissive: 0x7c2d12,
        emissiveIntensity: 0.45,
        roughness: 0.55,
      })
    );
    const matCarpetMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.0 })
    );

    const poleGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.04, 2.25, 8));
    const canopyTopGeo = trackGeo(new THREE.BoxGeometry(2.35, 0.12, 1.55));
    const counterGeo = trackGeo(new THREE.BoxGeometry(1.95, 0.76, 0.72));
    const apronGeo = trackGeo(new THREE.BoxGeometry(1.98, 0.44, 0.75));
    const matGeo = trackGeo(new THREE.BoxGeometry(6.8, 0.03, 2.8));

    // Ground festival tarp / bazaar mat slightly raised above sand_path to prevent Z-fighting
    const groundMatMesh = new THREE.Mesh(matGeo, matCarpetMat);
    groundMatMesh.position.set(0, 0.022, 0.15);
    groundMatMesh.receiveShadow = true;
    this.group.add(groundMatMesh);

    // Helper to build a multi-part night market stall canopy
    const buildStallBay = (
      offsetX: number,
      canopyMat: THREE.Material,
      variant: 'grill' | 'kuih'
    ) => {
      const bay = new THREE.Group();
      bay.position.set(offsetX, 0, 0);

      // 4 Steel corner poles
      for (const [px, pz] of [
        [-1.05, -0.62],
        [1.05, -0.62],
        [-1.05, 0.62],
        [1.05, 0.62],
      ]) {
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(px, 1.125, pz);
        pole.castShadow = true;
        bay.add(pole);
      }

      // Pitched striped awning roof (2-part primary + valence trim)
      const roof = new THREE.Mesh(canopyTopGeo, canopyMat);
      roof.position.set(0, 2.28, 0);
      roof.rotation.x = 0.08;
      roof.castShadow = true;
      bay.add(roof);

      const trimGeo = trackGeo(new THREE.BoxGeometry(2.38, 0.16, 0.05));
      const frontTrim = new THREE.Mesh(trimGeo, canopyMat);
      frontTrim.position.set(0, 2.12, 0.76);
      bay.add(frontTrim);

      // Counter + patterned cloth skirt
      const counter = new THREE.Mesh(counterGeo, woodMat);
      counter.position.set(0, 0.38, 0.16);
      counter.castShadow = true;
      bay.add(counter);

      const cloth = new THREE.Mesh(apronGeo, tableClothMat);
      cloth.position.set(0, 0.28, 0.17);
      bay.add(cloth);

      if (variant === 'grill') {
        // Stainless flat-top Ramly grill + glowing charcoal bed + condiment bottles
        const grill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.1, 0.48)), stainlessMat);
        grill.position.set(-0.35, 0.81, 0.16);
        bay.add(grill);

        const coals = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.04, 0.36)), coalGlowMat);
        coals.position.set(-0.35, 0.86, 0.16);
        bay.add(coals);

        // Sauce squeeze bottles + food tray
        const bottleGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 8));
        const b1 = new THREE.Mesh(bottleGeo, trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })));
        b1.position.set(0.38, 0.85, 0.22);
        const b2 = new THREE.Mesh(bottleGeo, trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })));
        b2.position.set(0.5, 0.85, 0.2);
        const tray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.07, 0.32)), stainlessMat);
        tray.position.set(0.65, 0.795, 0.16);
        bay.add(b1, b2, tray);
      } else {
        // Brass Apam Balik pans + glowing emerald/gold Air Balang dispensers + Mini Wau Bulan ornament
        const panGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.22, 0.08, 12));
        const pan1 = new THREE.Mesh(panGeo, brassMat);
        pan1.position.set(-0.55, 0.8, 0.16);
        const pan2 = new THREE.Mesh(panGeo, brassMat);
        pan2.position.set(-0.02, 0.8, 0.16);
        bay.add(pan1, pan2);

        const jarGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.36, 0.24));
        const jar1 = new THREE.Mesh(jarGeo, katiraMat);
        jar1.position.set(0.45, 0.94, 0.16);
        const jar2 = new THREE.Mesh(jarGeo, jagungMat);
        jar2.position.set(0.76, 0.94, 0.16);
        bay.add(jar1, jar2);

        // Hanging decorative Wau Bulan silhouette on front-right pole
        const wauMesh = new THREE.Mesh(
          trackGeo(new THREE.OctahedronGeometry(0.22, 0)),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: 0xf43f5e,
              emissive: 0xbe123c,
              emissiveIntensity: 0.35,
              roughness: 0.45,
            })
          )
        );
        wauMesh.scale.set(1.2, 0.95, 0.2);
        wauMesh.position.set(1.06, 1.72, 0.64);
        bay.add(wauMesh);
      }

      this.group.add(bay);
    };

    buildStallBay(-2.0, redCanopyMat, 'grill');
    buildStallBay(2.0, emeraldCanopyMat, 'kuih');

    // Center Welcome Signboard Span linking both stalls
    const signBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.95, 0.48, 0.09)), bannerMat);
    signBoard.position.set(0, 2.25, 0.62);
    signBoard.castShadow = true;
    this.group.add(signBoard);

    // Overhead String Fairy Light Wire + 13 Glowing Bulbs spanning the stalls
    const wireGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 6.2, 6));
    wireGeo.rotateZ(Math.PI / 2);
    const wireMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x1e293b }));
    const wire = new THREE.Mesh(wireGeo, wireMat);
    wire.position.set(0, 2.48, 0.65);
    this.group.add(wire);

    const bulbGeo = trackGeo(new THREE.SphereGeometry(0.07, 8, 8));
    const bulbPalette = [0xfef08a, 0xfbbf24, 0xfb7185, 0x34d399];
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const bx = THREE.MathUtils.lerp(-2.9, 2.9, t);
      const sag = Math.sin(t * Math.PI) * 0.14;
      const col = bulbPalette[i % bulbPalette.length];
      const bMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 1.8,
          roughness: 0.25,
        })
      );
      this.bulbMats.push(bMat);
      const bulb = new THREE.Mesh(bulbGeo, bMat);
      bulb.position.set(bx, 2.45 - sag, 0.65);
      this.fairyBulbs.push(bulb);
      this.group.add(bulb);
    }

    // Two warm Pasar Malam PointLights illuminating the night bazaar
    for (const lx of [-1.85, 1.85]) {
      const pt = new THREE.PointLight(0xffb347, 0, 12, 1.7);
      pt.position.set(lx, 2.15, 0.75);
      this.pointLights.push(pt);
      this.group.add(pt);
    }

    // Friendly Pasar Malam Vendor standing behind the center-left stall
    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a074, roughness: 0.8 }));
    const shirtMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.75 }));
    const apronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 }));
    const songkokMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 }));

    const torso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.48, 0.24)), shirtMat);
    torso.position.set(0, 0.85, 0);
    const apron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.42, 0.04)), apronMat);
    apron.position.set(0, 0.82, 0.13);
    const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.3, 0.28)), skinMat);
    head.position.set(0, 1.26, 0);
    const songkok = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.12, 0.3)), songkokMat);
    songkok.position.set(0, 1.44, 0);
    const armGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.36, 0.11));
    const leftArm = new THREE.Mesh(armGeo, shirtMat);
    leftArm.position.set(-0.25, 0.88, 0.02);

    this.vendorRightArm.position.set(0.25, 1.02, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, shirtMat);
    rightArmMesh.position.set(0, -0.14, 0);
    this.vendorRightArm.add(rightArmMesh);

    this.vendorGroup.add(torso, apron, head, songkok, leftArm, this.vendorRightArm);
    this.vendorGroup.position.set(-1.35, 0, -0.34);
    this.group.add(this.vendorGroup);

    // Rising Grill Smoke / Warm Steam Particle Emitter
    const sPos = new Float32Array(this.steamCount * 3);
    for (let i = 0; i < this.steamCount; i++) {
      sPos[i * 3 + 0] = -2.35 + (Math.random() - 0.5) * 0.85;
      sPos[i * 3 + 1] = 0.92 + Math.random() * 1.4;
      sPos[i * 3 + 2] = 0.15 + (Math.random() - 0.5) * 0.4;
    }
    this.steamGeo = trackGeo(new THREE.BufferGeometry());
    this.steamGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    this.steamMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xfef3c7,
        size: 0.16,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    this.steamPoints = new THREE.Points(this.steamGeo, this.steamMat);
    this.steamPoints.frustumCulled = false;
    this.group.add(this.steamPoints);
  }

  public getActiveEvent(): PasarMalamEventDef | null {
    return this.activeEvent;
  }

  public update(
    dt: number,
    timeSec: number,
    day: number,
    minutes: number,
    camX: number,
    camZ: number,
    isOutdoor: boolean
  ) {
    const evt = isOutdoor ? getActivePasarMalam(day, minutes) : null;
    this.activeEvent = evt;

    if (!evt) {
      this.group.visible = false;
      for (const pt of this.pointLights) pt.intensity = 0;
      return;
    }

    const wx = evt.centerX + 0.5;
    const wz = evt.centerY + 0.5;
    this.group.position.set(wx, 0, wz);

    const dist = Math.hypot(wx - camX, wz - camZ);
    const near = dist < 56;
    this.group.visible = near;
    this.lastNear = near;

    if (!near) {
      for (const pt of this.pointLights) pt.intensity = 0;
      return;
    }

    // Warm glowing intensity scales up naturally toward evening/night
    const hour = (minutes % 1440) / 60;
    const duskBoost = hour >= 18.0 || hour < 6.0 ? 1.0 : 0.65;
    for (let i = 0; i < this.pointLights.length; i++) {
      this.pointLights[i].intensity = (2.6 + Math.sin(timeSec * 3.1 + i) * 0.25) * duskBoost;
    }

    // Subtle warm fairy-light twinkle
    for (let i = 0; i < this.bulbMats.length; i++) {
      this.bulbMats[i].emissiveIntensity = 1.45 + Math.sin(timeSec * 3.6 + i * 0.9) * 0.45;
    }

    // Friendly waving hawker motion
    this.vendorRightArm.rotation.z = -0.35 + Math.sin(timeSec * 4.2) * 0.28;
    this.vendorGroup.position.y = Math.abs(Math.sin(timeSec * 2.4)) * 0.03;

    // Rising charcoal grill steam particles (zero allocations)
    const posAttr = this.steamGeo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < this.steamCount; i++) {
      const idx = i * 3;
      arr[idx + 1] += (0.55 + (i % 4) * 0.12) * dt;
      arr[idx + 0] += Math.sin(timeSec * 2.2 + i) * 0.14 * dt;
      if (arr[idx + 1] > 2.35) {
        arr[idx + 0] = -2.35 + (Math.random() - 0.5) * 0.78;
        arr[idx + 1] = 0.9;
        arr[idx + 2] = 0.15 + (Math.random() - 0.5) * 0.35;
      }
    }
    posAttr.needsUpdate = true;
  }

  public raycastHit(raycaster: THREE.Raycaster, sphereHelper: THREE.Sphere): PasarMalamEventDef | null {
    if (!this.activeEvent || !this.lastNear || !this.group.visible) return null;
    sphereHelper.center.set(this.activeEvent.centerX + 0.5, 1.2, this.activeEvent.centerY + 0.5);
    sphereHelper.radius = 3.6;
    if (raycaster.ray.intersectsSphere(sphereHelper)) {
      return this.activeEvent;
    }
    return null;
  }

  public dispose() {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
  }
}
