import * as THREE from 'three';
import { ITEMS } from '../data/items';
import { Appearance, Direction } from '../types/game';
import { MaterialPalette } from './threeMaterials';

export function directionToYaw(dir: Direction): number {
  switch (dir) {
    case 'down':
      return 0;
    case 'right':
      return Math.PI / 2;
    case 'up':
      return Math.PI;
    case 'left':
      return -Math.PI / 2;
  }
}

export interface CharacterRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  questMarker?: THREE.Mesh;
  dispose: () => void;
}

export function createCharacter3D(
  appearance: Appearance,
  palette: MaterialPalette,
  hasQuest = false
): CharacterRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // Contact ambient-occlusion shadow grounded at y = 0.015
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(0.95, 0.95));
  const shadowMesh = new THREE.Mesh(shadowGeo, palette.contactShadow);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  group.add(shadowMesh);

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: appearance.skin,
      roughness: 0.58,
      metalness: 0.02,
      envMapIntensity: 0.72,
    })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: appearance.shirt,
      roughness: 0.82,
      metalness: 0.03,
    })
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: appearance.pants,
      roughness: 0.85,
      metalness: 0.04,
    })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: appearance.hair,
      roughness: 0.56,
      metalness: 0.08,
    })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.12 })
  );
  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65, metalness: 0.05 })
  );
  const eyeIrisMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.15 })
  );
  const eyeWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.02 })
  );
  const beltMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.25 })
  );

  // Articulated Rounded Legs + Sneakers (pivoted at hip y = 0.46)
  const legGeo = trackGeo(new THREE.CapsuleGeometry(0.082, 0.24, 5, 10));
  const shoeUpperGeo = trackGeo(new THREE.CapsuleGeometry(0.072, 0.11, 5, 10));
  shoeUpperGeo.rotateX(Math.PI / 2);
  const shoeSoleGeo = trackGeo(new THREE.BoxGeometry(0.15, 0.042, 0.24));

  const buildLeg = (xOff: number): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOff, 0.46, 0);

    const legMesh = new THREE.Mesh(legGeo, pantsMat);
    legMesh.position.y = -0.18;
    legMesh.castShadow = true;

    const shoe = new THREE.Mesh(shoeUpperGeo, shoeMat);
    shoe.position.set(0, -0.39, 0.035);
    shoe.castShadow = true;

    const sole = new THREE.Mesh(shoeSoleGeo, soleMat);
    sole.position.set(0, -0.435, 0.035);
    legPivot.add(legMesh, shoe, sole);
    return legPivot;
  };

  const leftLeg = buildLeg(-0.115);
  const rightLeg = buildLeg(0.115);
  bodyGroup.add(leftLeg, rightLeg);

  // Contoured Torso (tapered chest + rounded shoulders + belt + collar)
  const pelvisGeo = trackGeo(new THREE.CylinderGeometry(0.185, 0.195, 0.13, 12));
  pelvisGeo.scale(1.15, 1, 0.72);
  const pelvis = new THREE.Mesh(pelvisGeo, pantsMat);
  pelvis.position.y = 0.47;
  pelvis.castShadow = true;

  const beltGeo = trackGeo(new THREE.CylinderGeometry(0.195, 0.195, 0.045, 12));
  beltGeo.scale(1.15, 1, 0.74);
  const belt = new THREE.Mesh(beltGeo, beltMat);
  belt.position.y = 0.53;

  const chestGeo = trackGeo(new THREE.CylinderGeometry(0.225, 0.185, 0.4, 14));
  chestGeo.scale(1.12, 1, 0.7);
  const chest = new THREE.Mesh(chestGeo, shirtMat);
  chest.position.y = 0.73;
  chest.castShadow = true;
  chest.receiveShadow = true;

  const shoulderBridgeGeo = trackGeo(new THREE.CapsuleGeometry(0.11, 0.34, 6, 12));
  shoulderBridgeGeo.rotateZ(Math.PI / 2);
  shoulderBridgeGeo.scale(1, 0.82, 0.95);
  const shoulderBridge = new THREE.Mesh(shoulderBridgeGeo, shirtMat);
  shoulderBridge.position.y = 0.88;
  shoulderBridge.castShadow = true;

  const collarGeo = trackGeo(new THREE.TorusGeometry(0.105, 0.026, 6, 14));
  collarGeo.rotateX(Math.PI / 2);
  const collar = new THREE.Mesh(collarGeo, shirtMat);
  collar.position.y = 0.945;

  bodyGroup.add(pelvis, belt, chest, shoulderBridge, collar);

  // Optional contoured apron
  if (appearance.apron) {
    const apronMat = trackMat(
      new THREE.MeshStandardMaterial({ color: appearance.apron, roughness: 0.85, metalness: 0.0 })
    );
    const apronGeo = trackGeo(
      new THREE.CylinderGeometry(0.21, 0.22, 0.42, 10, 1, false, -Math.PI * 0.42, Math.PI * 0.84)
    );
    apronGeo.scale(1.06, 1, 0.76);
    const apron = new THREE.Mesh(apronGeo, apronMat);
    apron.position.set(0, 0.61, 0.015);
    bodyGroup.add(apron);
  }

  // Sculpted Rounded Arms + Hands (pivoted at shoulder y = 0.88)
  const sleeveGeo = trackGeo(new THREE.CapsuleGeometry(0.068, 0.1, 5, 10));
  const forearmGeo = trackGeo(new THREE.CapsuleGeometry(0.052, 0.18, 5, 10));
  const handGeo = trackGeo(new THREE.SphereGeometry(0.056, 8, 8));

  const buildArm = (xOff: number): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOff, 0.88, 0);

    const sleeve = new THREE.Mesh(sleeveGeo, shirtMat);
    sleeve.position.y = -0.07;
    sleeve.castShadow = true;

    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.position.y = -0.22;
    forearm.castShadow = true;

    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.y = -0.35;
    hand.castShadow = true;

    armPivot.add(sleeve, forearm, hand);
    return armPivot;
  };

  const leftArm = buildArm(-0.295);
  const rightArm = buildArm(0.295);
  bodyGroup.add(leftArm, rightArm);

  // Neck & Sculpted Rounded Cranium (y = 0.94)
  const head = new THREE.Group();
  head.position.set(0, 0.94, 0);

  const neckGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.085, 0.1, 10));
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = 0.04;
  head.add(neck);

  const craniumGeo = trackGeo(new THREE.SphereGeometry(0.195, 16, 14));
  craniumGeo.scale(0.96, 1.04, 0.95);
  const cranium = new THREE.Mesh(craniumGeo, skinMat);
  cranium.position.y = 0.21;
  cranium.castShadow = true;
  head.add(cranium);

  // Subtle nose & ears for realistic 3D head readability
  const noseGeo = trackGeo(new THREE.SphereGeometry(0.032, 8, 6));
  noseGeo.scale(0.9, 1.2, 1.15);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.position.set(0, 0.19, 0.185);
  head.add(nose);

  const earGeo = trackGeo(new THREE.SphereGeometry(0.038, 8, 6));
  earGeo.scale(0.55, 1.15, 0.85);
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(-0.185, 0.2, -0.01);
  const earR = new THREE.Mesh(earGeo, skinMat);
  earR.position.set(0.185, 0.2, -0.01);
  head.add(earL, earR);

  // Expressive Eyes with sclera + iris + specular catchlight (+Z face)
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.032, 8, 8));
  scleraGeo.scale(1.0, 1.15, 0.45);
  const irisGeo = trackGeo(new THREE.SphereGeometry(0.022, 8, 8));
  irisGeo.scale(1.0, 1.15, 0.5);
  const glintGeo = trackGeo(new THREE.SphereGeometry(0.008, 6, 6));

  for (const sx of [-0.072, 0.072]) {
    const sclera = new THREE.Mesh(scleraGeo, eyeWhiteMat);
    sclera.position.set(sx, 0.225, 0.168);
    const iris = new THREE.Mesh(irisGeo, eyeIrisMat);
    iris.position.set(sx, 0.225, 0.178);
    const glint = new THREE.Mesh(glintGeo, eyeWhiteMat);
    glint.position.set(sx + 0.008, 0.236, 0.186);
    head.add(sclera, iris, glint);
  }

  // Sculpted Hair / Tudung / Songkok / Cap / Straw Hat
  if (appearance.hat === 'tudung') {
    const tudungHoodGeo = trackGeo(
      new THREE.SphereGeometry(0.212, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.72)
    );
    tudungHoodGeo.scale(1.0, 1.05, 1.03);
    const tudungHood = new THREE.Mesh(tudungHoodGeo, shirtMat);
    tudungHood.position.set(0, 0.22, -0.02);
    tudungHood.rotation.x = -0.22;
    tudungHood.castShadow = true;

    const tudungDrapeGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.22, 14));
    tudungDrapeGeo.scale(1.05, 1, 0.85);
    const tudungDrape = new THREE.Mesh(tudungDrapeGeo, shirtMat);
    tudungDrape.position.set(0, 0.04, 0.0);
    head.add(tudungHood, tudungDrape);
  } else if (appearance.hat === 'songkok') {
    const songkokMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.62, metalness: 0.05 })
    );
    const songkokGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 0.15, 16));
    songkokGeo.scale(0.95, 1, 1.08);
    const songkok = new THREE.Mesh(songkokGeo, songkokMat);
    songkok.position.set(0, 0.37, 0);
    songkok.castShadow = true;

    const hairBackGeo = trackGeo(
      new THREE.SphereGeometry(0.202, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)
    );
    const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
    hairBack.position.set(0, 0.22, -0.02);
    hairBack.rotation.x = -0.4;
    head.add(songkok, hairBack);
  } else if (appearance.hat === 'cap') {
    const capMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.58, metalness: 0.08 })
    );
    const capDomeGeo = trackGeo(
      new THREE.SphereGeometry(0.206, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)
    );
    const capDome = new THREE.Mesh(capDomeGeo, capMat);
    capDome.position.set(0, 0.24, -0.005);
    capDome.castShadow = true;

    const brimGeo = trackGeo(
      new THREE.CylinderGeometry(0.22, 0.23, 0.025, 14, 1, false, -Math.PI * 0.38, Math.PI * 0.76)
    );
    brimGeo.scale(0.92, 1, 1.45);
    const capBrim = new THREE.Mesh(brimGeo, capMat);
    capBrim.position.set(0, 0.27, 0.06);
    capBrim.rotation.x = 0.14;
    head.add(capDome, capBrim);
  } else if (appearance.hat === 'straw') {
    const strawMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82, metalness: 0.02 })
    );
    const bandMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 })
    );
    const brimGeo = trackGeo(new THREE.CylinderGeometry(0.38, 0.42, 0.032, 20));
    const brim = new THREE.Mesh(brimGeo, strawMat);
    brim.position.set(0, 0.34, 0);
    brim.castShadow = true;

    const crownGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 18));
    const crown = new THREE.Mesh(crownGeo, strawMat);
    crown.position.set(0, 0.42, 0);

    const ribbonGeo = trackGeo(new THREE.CylinderGeometry(0.215, 0.222, 0.038, 18));
    const ribbon = new THREE.Mesh(ribbonGeo, bandMat);
    ribbon.position.set(0, 0.37, 0);
    head.add(brim, crown, ribbon);
  } else {
    // Sculpted layered hair cap + fringe + back volume
    const hairCapGeo = trackGeo(
      new THREE.SphereGeometry(0.208, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)
    );
    hairCapGeo.scale(1.0, 1.04, 1.02);
    const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
    hairCap.position.set(0, 0.225, -0.02);
    hairCap.rotation.x = -0.32;
    hairCap.castShadow = true;

    const bangGeo = trackGeo(new THREE.CapsuleGeometry(0.055, 0.16, 4, 8));
    bangGeo.rotateZ(Math.PI / 2);
    const bang = new THREE.Mesh(bangGeo, hairMat);
    bang.position.set(0, 0.355, 0.105);
    head.add(hairCap, bang);
  }

  bodyGroup.add(head);

  let questMarker: THREE.Mesh | undefined;
  if (hasQuest) {
    const markerMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.1,
        roughness: 0.2,
        metalness: 0.45,
      })
    );
    questMarker = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.14, 0)), markerMat);
    questMarker.position.y = 1.68;
    group.add(questMarker);
  }

  return {
    group,
    bodyGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    head,
    questMarker,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

export interface VehicleRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  headlightMeshL: THREE.Mesh;
  headlightMeshR: THREE.Mesh;
  dispose: () => void;
}

function createExtrudedVehicleSideProfile(
  points: [number, number][],
  totalWidth: number,
  bevel = 0.038
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const innerDepth = Math.max(0.1, totalWidth - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.translate(0, 0, -innerDepth / 2);
  // Rotate so 2D +X (nose) points along +Z forward axis
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function createVehicle3D(
  kind: 'myvi' | 'saga' | 'taxi' | 'bus' | 'kapcai',
  color: string,
  palette: MaterialPalette
): VehicleRig {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const wheels: THREE.Mesh[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const paintMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.22,
      metalness: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.35,
    })
  );
  const tireMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.86, metalness: 0.05 })
  );
  const trimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.35 })
  );
  const rimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.18,
      metalness: 0.92,
      envMapIntensity: 1.3,
    })
  );

  if (kind === 'kapcai') {
    const shadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.95, 1.48)),
      palette.contactShadow
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    group.add(shadow);

    const tireGeo = trackGeo(new THREE.TorusGeometry(0.165, 0.048, 8, 18));
    tireGeo.rotateY(Math.PI / 2);
    const rimGeo = trackGeo(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 12));
    rimGeo.rotateZ(Math.PI / 2);

    for (const wz of [0.44, -0.41]) {
      const wheel = new THREE.Mesh(tireGeo, tireMat);
      wheel.position.set(0, 0.21, wz);
      wheel.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheel.add(rim);
      wheels.push(wheel);
      group.add(wheel);
    }

    // Sculpted kapcai fairing body
    const bodyGeo = trackGeo(
      createExtrudedVehicleSideProfile(
        [
          [-0.5, 0.34],
          [0.36, 0.3],
          [0.44, 0.48],
          [0.24, 0.56],
          [0.12, 0.4],
          [-0.08, 0.48],
          [-0.48, 0.52],
        ],
        0.25,
        0.025
      )
    );
    const body = new THREE.Mesh(bodyGeo, paintMat);
    body.castShadow = true;
    group.add(body);

    // Ergonomic sculpted seat
    const seatGeo = trackGeo(new THREE.CapsuleGeometry(0.085, 0.36, 4, 8));
    seatGeo.rotateX(Math.PI / 2);
    seatGeo.scale(1.25, 0.65, 1);
    const seat = new THREE.Mesh(seatGeo, tireMat);
    seat.position.set(0, 0.54, -0.18);
    group.add(seat);

    // Front mudguard + telescopic fork + handlebars + windscreen
    const fenderGeo = trackGeo(new THREE.CylinderGeometry(0.19, 0.19, 0.13, 10, 1, false, 0, Math.PI * 0.55));
    fenderGeo.rotateZ(Math.PI / 2);
    const fender = new THREE.Mesh(fenderGeo, paintMat);
    fender.position.set(0, 0.24, 0.44);
    fender.rotation.x = -0.35;

    const forkGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.055, 0.46, 8));
    const fork = new THREE.Mesh(forkGeo, trimMat);
    fork.position.set(0, 0.49, 0.34);
    fork.rotation.x = -0.25;

    const cowlGeo = trackGeo(new THREE.SphereGeometry(0.13, 10, 8));
    cowlGeo.scale(1.15, 0.9, 1.1);
    const cowl = new THREE.Mesh(cowlGeo, paintMat);
    cowl.position.set(0, 0.67, 0.31);

    const visor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.2, 0.15, 0.03)),
      palette.carGlass
    );
    visor.position.set(0, 0.77, 0.32);
    visor.rotation.x = -0.38;

    const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.58, 8)), palette.metalChrome);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.73, 0.27);

    const exhaust = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.038, 0.052, 0.58, 10)),
      palette.metalChrome
    );
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.16, 0.23, -0.24);
    group.add(fender, fork, cowl, visor, bar, exhaust);

    const headlightMeshL = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.075, 8, 8)),
      palette.headlightMat
    );
    headlightMeshL.scale.set(1.2, 0.75, 0.7);
    headlightMeshL.position.set(0, 0.67, 0.41);

    const headlightMeshR = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.07, 0.05)),
      palette.taillightMat
    );
    headlightMeshR.position.set(0, 0.49, -0.5);
    group.add(headlightMeshL, headlightMeshR);

    return {
      group,
      wheels,
      headlightMeshL,
      headlightMeshR,
      dispose: () => {
        for (const g of geos) g.dispose();
        for (const m of mats) m.dispose();
      },
    };
  }

  const isBus = kind === 'bus';
  const isSedan = kind === 'saga' || kind === 'taxi';
  const length = isBus ? 2.52 : isSedan ? 1.88 : 1.68;
  const width = isBus ? 1.06 : 0.94;
  const halfL = length / 2;

  // Ground ambient contact shadow
  const shadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(width + 0.5, length + 0.48)),
    palette.contactShadow
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  // Sculpted extruded automotive silhouette
  let bodyProfile: [number, number][];
  let glassHeight = 0.64;
  let glassLen = 1.0;
  let glassZ = -0.05;

  if (isBus) {
    bodyProfile = [
      [-halfL, 0.2],
      [halfL - 0.04, 0.2],
      [halfL, 0.38],
      [halfL - 0.03, 1.02],
      [halfL - 0.14, 1.38],
      [-halfL + 0.08, 1.38],
      [-halfL, 1.28],
    ];
    glassHeight = 0.44;
    glassLen = length - 0.12;
    glassZ = 0.02;
  } else if (isSedan) {
    bodyProfile = [
      [-halfL + 0.04, 0.18],
      [halfL - 0.05, 0.18],
      [halfL, 0.34],
      [halfL - 0.08, 0.56],
      [0.34, 0.63],
      [0.06, 0.94],
      [-0.46, 0.93],
      [-0.7, 0.64],
      [-halfL, 0.58],
      [-halfL, 0.3],
    ];
    glassHeight = 0.27;
    glassLen = 0.88;
    glassZ = -0.14;
  } else {
    // Sleek hatchback (Perodua Myvi proportions)
    bodyProfile = [
      [-halfL + 0.04, 0.18],
      [halfL - 0.05, 0.18],
      [halfL, 0.34],
      [halfL - 0.07, 0.58],
      [0.32, 0.65],
      [0.08, 0.96],
      [-0.56, 0.95],
      [-halfL + 0.08, 0.66],
      [-halfL, 0.42],
    ];
    glassHeight = 0.28;
    glassLen = 0.96;
    glassZ = -0.12;
  }

  const chassisGeo = trackGeo(createExtrudedVehicleSideProfile(bodyProfile, width - 0.06, 0.038));
  const chassis = new THREE.Mesh(chassisGeo, paintMat);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Taxi contrasting white roof cap
  if (kind === 'taxi') {
    const whiteMat = trackMat(
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.25, clearcoat: 0.9 })
    );
    const roofCap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width - 0.22, 0.06, 0.6)),
      whiteMat
    );
    roofCap.position.set(0, 0.96, -0.18);
    const signMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.05,
        roughness: 0.25,
      })
    );
    const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.09, 0.15)), signMat);
    sign.position.set(0, 1.03, 0.02);
    group.add(roofCap, sign);
  }

  // Bus twin roof AC units + destination LED strip
  if (isBus) {
    const acMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 }));
    for (const az of [-0.5, 0.45]) {
      const ac = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.14, 0.56)), acMat);
      ac.position.set(0, 1.46, az);
      group.add(ac);
    }
    const ledMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.15 })
    );
    const led = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.11, 0.05)), ledMat);
    led.position.set(0, 1.24, halfL - 0.02);
    group.add(led);
  }

  // Wrap-around dark tinted glasshouse & sloped windshield
  const cabinGlassY = isBus ? 0.94 : 0.77;
  const winBand = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width - 0.05, glassHeight, glassLen)),
    palette.carGlass
  );
  winBand.position.set(0, cabinGlassY, glassZ);
  group.add(winBand);

  if (!isBus) {
    const windshield = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width - 0.16, 0.34, 0.05)),
      palette.carGlass
    );
    windshield.position.set(0, 0.78, 0.22);
    windshield.rotation.x = -0.68;
    group.add(windshield);

    // Side wing mirrors
    const mirrorGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.06, 0.07));
    for (const sx of [-1, 1]) {
      const mirror = new THREE.Mesh(mirrorGeo, paintMat);
      mirror.position.set(sx * (width * 0.52), 0.65, 0.25);
      group.add(mirror);
    }
  }

  // Front grille & lower bumper lip (+Z)
  const grille = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width * 0.52, isBus ? 0.22 : 0.12, 0.06)),
    trimMat
  );
  grille.position.set(0, isBus ? 0.38 : 0.32, halfL + 0.015);
  const bumper = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width * 0.92, 0.1, 0.08)),
    trimMat
  );
  bumper.position.set(0, 0.22, halfL - 0.01);
  group.add(grille, bumper);

  // Wheels: realistic tire torus + hubcap disc + alloy rim
  const wheelR = isBus ? 0.21 : 0.175;
  const tireGeo = trackGeo(new THREE.CylinderGeometry(wheelR, wheelR, 0.125, 16));
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = trackGeo(new THREE.CylinderGeometry(wheelR * 0.62, wheelR * 0.62, 0.132, 12));
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = trackGeo(new THREE.CylinderGeometry(wheelR * 0.24, wheelR * 0.24, 0.14, 10));
  hubGeo.rotateZ(Math.PI / 2);

  const wz = isBus ? length * 0.31 : length * 0.32;
  const wx = width * 0.45;
  for (const [x, z] of [
    [-wx, wz],
    [wx, wz],
    [-wx, -wz],
    [wx, -wz],
  ]) {
    const wheel = new THREE.Mesh(tireGeo, tireMat);
    wheel.position.set(x, wheelR, z);
    wheel.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    const hub = new THREE.Mesh(hubGeo, trimMat);
    wheel.add(rim, hub);
    wheels.push(wheel);
    group.add(wheel);
  }

  // Sculpted LED Headlights (+Z front) & Taillights (-Z rear)
  const hlGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.09, 0.06));
  const headlightMeshL = new THREE.Mesh(hlGeo, palette.headlightMat);
  headlightMeshL.position.set(-width * 0.32, isBus ? 0.42 : 0.42, halfL + 0.01);
  const headlightMeshR = new THREE.Mesh(hlGeo, palette.headlightMat);
  headlightMeshR.position.set(width * 0.32, isBus ? 0.42 : 0.42, halfL + 0.01);
  group.add(headlightMeshL, headlightMeshR);

  const tailL = new THREE.Mesh(hlGeo, palette.taillightMat);
  tailL.position.set(-width * 0.32, isBus ? 0.44 : 0.44, -halfL - 0.01);
  const tailR = new THREE.Mesh(hlGeo, palette.taillightMat);
  tailR.position.set(width * 0.32, isBus ? 0.44 : 0.44, -halfL - 0.01);
  group.add(tailL, tailR);

  return {
    group,
    wheels,
    headlightMeshL,
    headlightMeshR,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

export interface CatRig {
  group: THREE.Group;
  tail: THREE.Mesh;
  dispose: () => void;
}

export function createCat3D(coat: 'orange' | 'calico', palette: MaterialPalette): CatRig {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const bodyCol = coat === 'orange' ? 0xf97316 : 0xfef3c7;
  const patchCol = coat === 'orange' ? 0xc2410c : 0x334155;
  const bodyMat = trackMat(new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.78 }));
  const patchMat = trackMat(new THREE.MeshStandardMaterial({ color: patchCol, roughness: 0.82 }));
  const eyeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18 }));
  const noseMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45 }));

  const shadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.58, 0.68)), palette.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  group.add(shadow);

  const bodyGeo = trackGeo(new THREE.CapsuleGeometry(0.115, 0.22, 6, 12));
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.set(0, 0.16, 0);
  body.castShadow = true;
  group.add(body);

  // Cute paws
  const pawGeo = trackGeo(new THREE.CapsuleGeometry(0.032, 0.06, 4, 8));
  for (const [px, pz] of [
    [-0.07, 0.13],
    [0.07, 0.13],
    [-0.07, -0.13],
    [0.07, -0.13],
  ]) {
    const paw = new THREE.Mesh(pawGeo, bodyMat);
    paw.position.set(px, 0.06, pz);
    group.add(paw);
  }

  const patchGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 8));
  patchGeo.scale(1.08, 0.75, 1.0);
  const patch = new THREE.Mesh(patchGeo, patchMat);
  patch.position.set(0, 0.2, -0.04);
  group.add(patch);

  const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 12, 10)), bodyMat);
  head.position.set(0, 0.27, 0.21);
  head.castShadow = true;
  group.add(head);

  const earGeo = trackGeo(new THREE.ConeGeometry(0.046, 0.095, 6));
  const earL = new THREE.Mesh(earGeo, patchMat);
  earL.position.set(-0.072, 0.39, 0.2);
  earL.rotation.z = 0.2;
  const earR = new THREE.Mesh(earGeo, bodyMat);
  earR.position.set(0.072, 0.39, 0.2);
  earR.rotation.z = -0.2;
  group.add(earL, earR);

  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.02, 8, 6));
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.052, 0.29, 0.315);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.052, 0.29, 0.315);
  const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.016, 6, 6)), noseMat);
  nose.position.set(0, 0.255, 0.33);
  group.add(eyeL, eyeR, nose);

  const tailGeo = trackGeo(new THREE.CapsuleGeometry(0.028, 0.2, 4, 8));
  const tail = new THREE.Mesh(tailGeo, patchMat);
  tail.position.set(0, 0.26, -0.24);
  tail.rotation.x = -0.55;
  group.add(tail);

  return {
    group,
    tail,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

export function createKTMTrain3D(palette: MaterialPalette): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const blueMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e3a8a,
      roughness: 0.24,
      metalness: 0.38,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
    })
  );
  const whiteMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.26,
      metalness: 0.18,
      clearcoat: 0.8,
    })
  );
  const redStripeMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.22, clearcoat: 0.6 })
  );
  const bogieMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58, metalness: 0.65 })
  );

  // Bevelled sleek KTM Komuter carriage cross-section
  const carGeo = trackGeo(
    createExtrudedVehicleSideProfile(
      [
        [-1.5, 0.26],
        [1.5, 0.26],
        [1.5, 1.54],
        [1.36, 1.68],
        [-1.36, 1.68],
        [-1.5, 1.54],
      ],
      1.52,
      0.045
    )
  );
  const stripeGeo = trackGeo(new THREE.BoxGeometry(1.56, 0.16, 3.04));
  const roofPodGeo = trackGeo(new THREE.BoxGeometry(1.1, 0.14, 1.6));
  const winGeo = trackGeo(new THREE.BoxGeometry(1.54, 0.44, 2.55));
  const bogieGeo = trackGeo(new THREE.BoxGeometry(1.32, 0.22, 2.65));
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 1.44, 12));
  wheelGeo.rotateZ(Math.PI / 2);

  for (let i = 0; i < 4; i++) {
    const car = new THREE.Group();
    car.position.set(0, 0, -i * 3.35);

    const bogie = new THREE.Mesh(bogieGeo, bogieMat);
    bogie.position.y = 0.16;

    for (const wz of [-0.9, -0.5, 0.5, 0.9]) {
      const axle = new THREE.Mesh(wheelGeo, palette.metalChrome);
      axle.position.set(0, 0.16, wz);
      car.add(axle);
    }

    const body = new THREE.Mesh(carGeo, whiteMat);
    body.castShadow = true;
    const skirt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.54, 0.34, 3.02)), blueMat);
    skirt.position.y = 0.42;
    const stripe = new THREE.Mesh(stripeGeo, redStripeMat);
    stripe.position.y = 0.72;
    const roof = new THREE.Mesh(roofPodGeo, blueMat);
    roof.position.y = 1.72;
    const windows = new THREE.Mesh(winGeo, palette.carGlass);
    windows.position.y = 1.15;

    car.add(bogie, body, skirt, stripe, roof, windows);

    if (i === 0) {
      // Streamlined angled Komuter bullet nose
      const noseGeo = trackGeo(
        createExtrudedVehicleSideProfile(
          [
            [1.48, 0.24],
            [2.05, 0.28],
            [1.98, 0.78],
            [1.64, 1.48],
            [1.48, 1.64],
          ],
          1.46,
          0.04
        )
      );
      const nose = new THREE.Mesh(noseGeo, blueMat);
      nose.castShadow = true;
      const cabGlass = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.22, 0.46, 0.08)),
        palette.carGlass
      );
      cabGlass.position.set(0, 1.16, 1.78);
      cabGlass.rotation.x = -0.45;
      const hl = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.92, 0.14, 0.08)),
        palette.headlightMat
      );
      hl.position.set(0, 0.52, 2.04);
      car.add(nose, cabGlass, hl);

      // Pantograph assembly on lead car
      const pantoBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.75, 0.04, 0.1)),
        palette.metalChrome
      );
      pantoBar.position.set(0, 2.02, -0.4);
      const pantoStrut = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.08, 0.28, 0.08)),
        palette.metalDark
      );
      pantoStrut.position.set(0, 1.88, -0.4);
      car.add(pantoBar, pantoStrut);
    }
    group.add(car);
  }

  return {
    group,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

export function createForageMesh3D(
  itemId: string,
  palette: MaterialPalette
): { group: THREE.Group; itemMesh: THREE.Object3D; dispose: () => void } {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const item = ITEMS[itemId];
  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: item?.color || '#ef4444',
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.45,
    emissive: item?.accent || '#fde047',
    emissiveIntensity: 0.18,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: item?.accent || '#fef08a',
    roughness: 0.38,
    metalness: 0.1,
  });
  mats.push(primaryMat, accentMat);

  const shadowGeo = new THREE.PlaneGeometry(0.62, 0.62);
  geos.push(shadowGeo);
  const shadow = new THREE.Mesh(shadowGeo, palette.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  const itemGroup = new THREE.Group();
  itemGroup.position.y = 0.36;

  if (itemId === 'bunga_raya') {
    const petalGeo = new THREE.SphereGeometry(0.11, 8, 6);
    petalGeo.scale(1.0, 0.28, 1.45);
    geos.push(petalGeo);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, primaryMat);
      petal.position.set(Math.sin(ang) * 0.13, 0, Math.cos(ang) * 0.13);
      petal.rotation.y = ang;
      petal.castShadow = true;
      itemGroup.add(petal);
    }
    const stamenGeo = new THREE.CylinderGeometry(0.022, 0.03, 0.22, 6);
    geos.push(stamenGeo);
    const stamen = new THREE.Mesh(stamenGeo, accentMat);
    stamen.position.y = 0.09;
    itemGroup.add(stamen);
  } else {
    const coreGeo =
      itemId === 'durian'
        ? new THREE.IcosahedronGeometry(0.22, 1)
        : new THREE.SphereGeometry(0.2, 14, 10);
    const stemGeo = new THREE.CylinderGeometry(0.025, 0.04, 0.14, 8);
    const leafGeo = new THREE.SphereGeometry(0.075, 8, 6);
    leafGeo.scale(1.5, 0.25, 0.7);
    geos.push(coreGeo, stemGeo, leafGeo);

    const core = new THREE.Mesh(coreGeo, primaryMat);
    core.castShadow = true;
    const stem = new THREE.Mesh(stemGeo, accentMat);
    stem.position.y = 0.21;
    const leaf = new THREE.Mesh(leafGeo, accentMat);
    leaf.position.set(0.09, 0.22, 0);
    leaf.rotation.z = -0.35;
    itemGroup.add(core, stem, leaf);
  }

  group.add(itemGroup);

  return {
    group,
    itemMesh: itemGroup,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
