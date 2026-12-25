import * as THREE from 'three';
import type { FinishOption, Model3DId } from '../data/products';
import type { StudioTextures } from './proceduralTextures';

export interface ProductModelHandle {
  group: THREE.Group;
  applyFinish: (finish: FinishOption) => void;
  updateAnimation: (explode: number, elapsed: number) => void;
  shadowScale: [number, number];
  defaultCameraPos: [number, number, number];
  defaultTarget: [number, number, number];
  dispose: () => void;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  shape.moveTo(-hw + rad, -hh);
  shape.lineTo(hw - rad, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  shape.lineTo(hw, hh - rad);
  shape.quadraticCurveTo(hw, hh, hw - rad, hh);
  shape.lineTo(-hw + rad, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  shape.lineTo(-hw, -hh + rad);
  shape.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return shape;
}

function disposeGroup(group: THREE.Group) {
  const seenMat = new Set<THREE.Material>();
  const seenGeo = new Set<THREE.BufferGeometry>();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (!seenGeo.has(obj.geometry)) {
        seenGeo.add(obj.geometry);
        obj.geometry.dispose();
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!seenMat.has(m)) {
          seenMat.add(m);
          m.dispose();
        }
      }
    }
  });
}

function enableShadows(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function groundGroupBottom(group: THREE.Group, targetY = 0) {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  if (isFinite(box.min.y)) {
    group.position.y += targetY - box.min.y;
  }
}

/* -------------------------------------------------------------------------- */
/*  1. KLANGFORM H1 — OVER-EAR ANC HEADPHONES                                 */
/* -------------------------------------------------------------------------- */
function buildHeadphonesModel(textures: StudioTextures): ProductModelHandle {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  // Shared PBR material palette updated dynamically by finish
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x2e3138,
    metalness: 0.42,
    roughness: 0.44,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
  });

  const metalMat = new THREE.MeshPhysicalMaterial({
    color: 0x7b828d,
    metalness: 0.88,
    roughness: 0.24,
    bumpMap: textures.brushedLinear,
    bumpScale: 0.008,
    anisotropy: 0.6,
  });

  const radialFaceMat = new THREE.MeshPhysicalMaterial({
    color: 0x6f7580,
    metalness: 0.84,
    roughness: 0.26,
    bumpMap: textures.brushedRadial,
    bumpScale: 0.012,
    clearcoat: 0.18,
  });

  const copperMat = new THREE.MeshPhysicalMaterial({
    color: 0xa66334,
    metalness: 0.92,
    roughness: 0.26,
    clearcoat: 0.3,
  });

  const cushionMat = new THREE.MeshStandardMaterial({
    color: 0x23262b,
    metalness: 0.04,
    roughness: 0.86,
    bumpMap: textures.leatherBump,
    bumpScale: 0.018,
  });

  const meshMat = new THREE.MeshStandardMaterial({
    color: 0x1e2024,
    metalness: 0.15,
    roughness: 0.78,
    bumpMap: textures.wovenBump,
    bumpScale: 0.02,
  });

  const dialMat = new THREE.MeshStandardMaterial({
    color: 0x868d98,
    metalness: 0.9,
    roughness: 0.28,
    bumpMap: textures.knurlBump,
    bumpScale: 0.02,
  });

  // Arched headband core curve
  const bandPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const angle = Math.PI * 0.1 + t * Math.PI * 0.8;
    bandPts.push(new THREE.Vector3(Math.cos(angle) * 1.18, Math.sin(angle) * 1.24 + 0.42, 0));
  }
  const bandCurve = new THREE.CatmullRomCurve3(bandPts);

  const headbandOuter = new THREE.Mesh(
    new THREE.TubeGeometry(bandCurve, 48, 0.125, 20, false),
    cushionMat
  );
  headbandOuter.scale.set(1, 0.72, 1.82);
  headbandOuter.position.y = 0.48;
  rig.add(headbandOuter);

  // Thin brushed metal spine running along top of headband
  const spinePts = bandPts.map((p) => new THREE.Vector3(p.x, p.y + 0.04, p.z));
  const spineMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spinePts), 40, 0.024, 12, false),
    metalMat
  );
  spineMesh.scale.set(1, 0.72, 2.2);
  spineMesh.position.y = 0.51;
  rig.add(spineMesh);

  // Under-headband inner acoustic padding strip (separates upward on explode)
  const padPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const angle = Math.PI * 0.24 + t * Math.PI * 0.52;
    padPts.push(new THREE.Vector3(Math.cos(angle) * 1.07, Math.sin(angle) * 1.13 + 0.4, 0));
  }
  const headbandPad = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(padPts), 32, 0.095, 16, false),
    meshMat
  );
  headbandPad.scale.set(1, 0.7, 1.55);
  headbandPad.position.y = 0.44;
  rig.add(headbandPad);

  // Earcup Lathe profile (outer industrial bevel shell)
  const shellProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.49, 0.04),
    new THREE.Vector2(0.54, 0.14),
    new THREE.Vector2(0.56, 0.26),
    new THREE.Vector2(0.54, 0.34),
    new THREE.Vector2(0.46, 0.36),
    new THREE.Vector2(0.0, 0.36),
  ];
  const shellGeo = new THREE.LatheGeometry(shellProfile, 48);

  const cupGroups: Array<{
    side: 1 | -1;
    shell: THREE.Mesh;
    copperRing: THREE.Mesh;
    faceplate: THREE.Mesh;
    driverGroup: THREE.Group;
    baffle: THREE.Mesh;
    cushion: THREE.Mesh;
  }> = [];

  for (const side of [-1, 1] as const) {
    // Slider block at headband end
    const slider = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.16, 20),
      metalMat
    );
    slider.position.set(side * 1.11, 0.72, 0);
    slider.scale.set(0.6, 1, 1.45);
    rig.add(slider);

    // Extending stem arm
    const stem = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.44, 0.14),
      metalMat
    );
    stem.position.set(side * 1.1, 0.48, 0);
    stem.rotation.z = side * -0.14;
    rig.add(stem);

    // Sculpted C-yoke arc wrapping earcup
    const yokeArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.61, 0.048, 16, 36, Math.PI * 0.92),
      metalMat
    );
    yokeArc.position.set(side * 0.87, -0.14, 0);
    yokeArc.rotation.y = side === 1 ? Math.PI * 0.5 : -Math.PI * 0.5;
    yokeArc.rotation.z = -Math.PI * 0.46;
    rig.add(yokeArc);

    // Hinge pivot pins top & bottom
    for (const py of [-0.73, 0.44]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 16), metalMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(side * 0.87, py, 0);
      rig.add(pin);
    }

    // Earcup assembly root
    const cupRoot = new THREE.Group();
    cupRoot.position.set(side * 0.82, -0.14, 0);
    cupRoot.rotation.z = side * 0.11; // ergonomic inward clamp angle
    rig.add(cupRoot);

    // 1. Main sculpted housing shell
    const shell = new THREE.Mesh(shellGeo, bodyMat);
    shell.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    shell.position.x = side * -0.14;
    cupRoot.add(shell);

    // 2. Signature copper acoustic ring
    const copperRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.455, 0.022, 16, 48),
      copperMat
    );
    copperRing.rotation.y = Math.PI / 2;
    copperRing.position.x = side * 0.08;
    cupRoot.add(copperRing);

    // 3. Brushed radial outer faceplate
    const faceplate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.435, 0.445, 0.06, 48),
      radialFaceMat
    );
    faceplate.rotation.z = Math.PI / 2;
    faceplate.position.x = side * 0.21;
    cupRoot.add(faceplate);

    // Subtle control crown dial on right earcup
    if (side === 1) {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 28), dialMat);
      crown.position.set(0.08, -0.45, 0.22);
      crown.rotation.x = Math.PI / 2;
      crown.rotation.z = 0.25;
      shell.add(crown);
    }

    // 4. Internal 40mm dynamic driver assembly (revealed on explode!)
    const driverGroup = new THREE.Group();
    const magnet = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.08, 32), metalMat);
    magnet.rotation.z = Math.PI / 2;
    driverGroup.add(magnet);
    const coilRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.026, 14, 40), copperMat);
    coilRing.rotation.y = Math.PI / 2;
    coilRing.position.x = side * -0.02;
    driverGroup.add(coilRing);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), copperMat);
    dome.rotation.z = side === 1 ? Math.PI / 2 : -Math.PI / 2;
    dome.position.x = side * -0.03;
    driverGroup.add(dome);
    driverGroup.position.x = side * -0.04;
    cupRoot.add(driverGroup);

    // 5. Inner acoustic mesh baffle
    const baffle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 40), meshMat);
    baffle.rotation.z = Math.PI / 2;
    baffle.position.x = side * -0.16;
    cupRoot.add(baffle);

    // 6. Plush oval memory-foam ear cushion
    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.145, 24, 48), cushionMat);
    cushion.rotation.y = Math.PI / 2;
    cushion.scale.set(0.95, 1.08, 1.0);
    cushion.position.x = side * -0.24;
    cupRoot.add(cushion);

    cupGroups.push({ side, shell, copperRing, faceplate, driverGroup, baffle, cushion });
  }

  enableShadows(rig);
  rig.scale.setScalar(1.02);
  // Lift so headphones sit gracefully hovering just above stage shadow plane
  groundGroupBottom(rig, 0.14);

  const baseRigY = rig.position.y;

  return {
    group: root,
    shadowScale: [2.8, 1.5],
    defaultCameraPos: [2.9, 1.65, 4.1],
    defaultTarget: [0, 1.12, 0],
    applyFinish: (finish) => {
      bodyMat.color.set(finish.hex);
      bodyMat.metalness = finish.metalness;
      bodyMat.roughness = finish.roughness;
      metalMat.color.set(finish.metalHex);
      radialFaceMat.color.set(finish.metalHex).offsetHSL(0, 0, -0.05);
      copperMat.color.set(finish.accentHex);
      cushionMat.color.set(finish.cushionHex);
      dialMat.color.set(finish.metalHex);
    },
    updateAnimation: (explode, elapsed) => {
      // Gentle studio float when assembled or exploded
      rig.position.y = baseRigY + Math.sin(elapsed * 1.15) * 0.045;
      rig.rotation.x = Math.sin(elapsed * 0.7) * 0.015;

      headbandPad.position.y = 0.44 - explode * 0.18;

      for (const c of cupGroups) {
        const s = c.side;
        c.shell.position.x = s * (-0.14 + explode * 0.22);
        c.copperRing.position.x = s * (0.08 + explode * 0.56);
        c.faceplate.position.x = s * (0.21 + explode * 0.88);
        c.driverGroup.position.x = s * (-0.04 + explode * 0.02);
        c.baffle.position.x = s * (-0.16 - explode * 0.14);
        c.cushion.position.x = s * (-0.24 - explode * 0.26);
      }
    },
    dispose: () => disposeGroup(root),
  };
}

/* -------------------------------------------------------------------------- */
/*  2. KLANGFORM E2 — TRUE WIRELESS EARBUDS & ALUMINUM CASE                   */
/* -------------------------------------------------------------------------- */
function buildEarbudsModel(textures: StudioTextures): ProductModelHandle {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x767d88,
    metalness: 0.72,
    roughness: 0.30,
    clearcoat: 0.22,
    bumpMap: textures.brushedLinear,
    bumpScale: 0.005,
  });

  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    metalness: 0.08,
    roughness: 0.72,
  });

  const stemPlateMat = new THREE.MeshPhysicalMaterial({
    color: 0xb6bdc8,
    metalness: 0.92,
    roughness: 0.20,
    bumpMap: textures.brushedLinear,
    bumpScale: 0.008,
    anisotropy: 0.7,
  });

  const copperMat = new THREE.MeshPhysicalMaterial({
    color: 0xa96b3d,
    metalness: 0.92,
    roughness: 0.25,
  });

  const tipMat = new THREE.MeshStandardMaterial({
    color: 0x2c3037,
    metalness: 0.0,
    roughness: 0.88,
  });

  // Lower pebble charging case
  const caseShape = createRoundedRectShape(1.92, 0.88, 0.43);
  const baseGeo = new THREE.ExtrudeGeometry(caseShape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 8,
    curveSegments: 24,
  });
  baseGeo.rotateX(Math.PI / 2);
  const caseBase = new THREE.Mesh(baseGeo, shellMat);
  caseBase.position.y = 0.66;
  rig.add(caseBase);

  // Interior dark charging cradle tray
  const trayShape = createRoundedRectShape(1.74, 0.7, 0.34);
  const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 4,
  });
  trayGeo.rotateX(Math.PI / 2);
  const cradleTray = new THREE.Mesh(trayGeo, interiorMat);
  cradleTray.position.y = 0.71;
  rig.add(cradleTray);

  // Molded earbud well recesses + brass charging pogo pins
  for (const side of [-1, 1] as const) {
    const well = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.9 })
    );
    well.position.set(side * 0.42, 0.72, -0.02);
    well.scale.set(1.05, 1, 0.85);
    rig.add(well);

    for (const px of [-0.045, 0.045]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 12), copperMat);
      pin.position.set(side * 0.42 + px, 0.735, -0.04);
      rig.add(pin);
    }
  }

  // Brushed aluminum hinge bar at rear
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.72, 16), stemPlateMat);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.71, -0.47);
  rig.add(hinge);

  // Subtle front thumb notch
  const notch = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.06), stemPlateMat);
  notch.position.set(0, 0.69, 0.47);
  rig.add(notch);

  // Hinged top lid pivoted precisely at rear hinge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.71, -0.47);
  rig.add(lidPivot);

  const lidGeo = new THREE.ExtrudeGeometry(caseShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 8,
    curveSegments: 24,
  });
  lidGeo.rotateX(Math.PI / 2);
  const lidMesh = new THREE.Mesh(lidGeo, shellMat);
  lidMesh.position.set(0, 0.40, 0.47);
  lidPivot.add(lidMesh);

  const lidInner = new THREE.Mesh(trayGeo, interiorMat);
  lidInner.position.set(0, 0.075, 0.47);
  lidPivot.add(lidInner);

  // Twin sculpted earbuds with separable internal layers
  interface BudHandle {
    side: 1 | -1;
    group: THREE.Group;
    stemPlate: THREE.Mesh;
    tipGroup: THREE.Group;
    driverBall: THREE.Mesh;
  }

  const buds: BudHandle[] = [];
  for (const side of [-1, 1] as const) {
    const bud = new THREE.Group();
    bud.position.set(side * 0.42, 0.88, 0.02);

    // Ergonomic acoustic chamber body
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 32, 24), shellMat);
    head.scale.set(1.05, 0.94, 1.15);
    bud.add(head);

    // Sculpted vertical stem
    const stemShape = createRoundedRectShape(0.115, 0.50, 0.055);
    const stemGeo = new THREE.ExtrudeGeometry(stemShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    const stemBody = new THREE.Mesh(stemGeo, shellMat);
    stemBody.position.set(side * 0.075, -0.25, 0.14);
    stemBody.rotation.z = side * 0.08;
    bud.add(stemBody);

    // Brushed metallic outer stem touch plate
    const stemPlate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.44, 0.018), stemPlateMat);
    stemPlate.position.set(side * 0.125, -0.02, 0.24);
    stemPlate.rotation.z = side * 0.08;
    bud.add(stemPlate);

    // Copper acoustic vent mesh accent on stem top
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.10, 0.012), copperMat);
    vent.position.set(side * 0.002, 0.125, 0.012);
    stemPlate.add(vent);

    // Internal micro-driver revealed when exploded
    const driverBall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.12, 0.09, 24),
      copperMat
    );
    driverBall.rotation.z = side * Math.PI / 2;
    driverBall.position.set(side * -0.10, 0.02, 0.02);
    bud.add(driverBall);

    // Angled sound nozzle & silicone ear tip
    const tipGroup = new THREE.Group();
    tipGroup.position.set(side * -0.20, 0.01, 0.04);
    tipGroup.rotation.z = side * (Math.PI * 0.46);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.09, 0.14, 24), stemPlateMat);
    tipGroup.add(nozzle);

    const tipDome = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.068, 0.0),
          new THREE.Vector2(0.08, 0.04),
          new THREE.Vector2(0.165, 0.02),
          new THREE.Vector2(0.155, 0.10),
          new THREE.Vector2(0.10, 0.17),
          new THREE.Vector2(0.048, 0.17),
        ],
        32
      ),
      tipMat
    );
    tipDome.position.y = 0.04;
    tipGroup.add(tipDome);
    bud.add(tipGroup);

    rig.add(bud);
    buds.push({ side, group: bud, stemPlate, tipGroup, driverBall });
  }

  enableShadows(rig);
  rig.scale.setScalar(1.22);
  groundGroupBottom(rig, 0.02);

  return {
    group: root,
    shadowScale: [2.7, 1.8],
    defaultCameraPos: [2.7, 1.9, 3.6],
    defaultTarget: [0, 0.92, -0.05],
    applyFinish: (finish) => {
      shellMat.color.set(finish.hex);
      shellMat.metalness = finish.metalness;
      shellMat.roughness = finish.roughness;
      stemPlateMat.color.set(finish.metalHex);
      copperMat.color.set(finish.accentHex);
      tipMat.color.set(finish.cushionHex);
    },
    updateAnimation: (explode, elapsed) => {
      // Smooth hinged lid opens first as explode increases
      const lidFactor = THREE.MathUtils.clamp(0.28 + explode * 1.65, 0, 1);
      lidPivot.rotation.x = -lidFactor * (Math.PI * 0.62);

      const lift = THREE.MathUtils.clamp((explode - 0.05) / 0.95, 0, 1);
      const partSplit = THREE.MathUtils.clamp((explode - 0.35) / 0.65, 0, 1);

      for (const b of buds) {
        const hover = Math.sin(elapsed * 1.5 + b.side * 0.8) * 0.03 * (0.3 + lift);
        b.group.position.set(
          b.side * (0.42 + lift * 0.36),
          0.95 + lift * 0.88 + hover,
          0.02 + lift * 0.42
        );
        b.group.rotation.y = b.side * (-0.18 + lift * 0.45);
        b.group.rotation.x = -lift * 0.22;

        // Separate brushed stem plate & silicone tip on full explode
        b.stemPlate.position.z = 0.24 + partSplit * 0.26;
        b.tipGroup.position.x = b.side * (-0.20 - partSplit * 0.36);
        b.driverBall.position.x = b.side * (-0.10 - partSplit * 0.10);
      }
    },
    dispose: () => disposeGroup(root),
  };
}

/* -------------------------------------------------------------------------- */
/*  3. KLANGFORM S3 — REFERENCE WIRELESS BOOKSHELF SPEAKER                    */
/* -------------------------------------------------------------------------- */
function buildSpeakerModel(textures: StudioTextures): ProductModelHandle {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const cabinetMat = new THREE.MeshPhysicalMaterial({
    color: 0xc6cbd2,
    metalness: 0.85,
    roughness: 0.24,
    bumpMap: textures.brushedLinear,
    bumpScale: 0.008,
    anisotropy: 0.65,
    clearcoat: 0.15,
  });

  const baffleMat = new THREE.MeshStandardMaterial({
    color: 0x22252b,
    metalness: 0.2,
    roughness: 0.58,
  });

  const grilleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.wovenFabric,
    bumpMap: textures.wovenBump,
    bumpScale: 0.024,
    roughness: 0.92,
    metalness: 0.02,
  });

  const copperMat = new THREE.MeshPhysicalMaterial({
    color: 0x9e6236,
    metalness: 0.9,
    roughness: 0.24,
    bumpMap: textures.brushedRadial,
    bumpScale: 0.01,
  });

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d21,
    metalness: 0.05,
    roughness: 0.88,
  });

  const dialMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0d4da,
    metalness: 0.94,
    roughness: 0.20,
    bumpMap: textures.knurlBump,
    bumpScale: 0.022,
  });

  // Main architectural chamfered cabinet enclosure
  const cabShape = createRoundedRectShape(1.62, 2.08, 0.18);
  const cabGeo = new THREE.ExtrudeGeometry(cabShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 6,
    curveSegments: 20,
  });
  cabGeo.translate(0, 0, -0.62);
  const cabinet = new THREE.Mesh(cabGeo, cabinetMat);
  cabinet.position.y = 1.16;
  rig.add(cabinet);

  // Dark matte front acoustic baffle plate
  const baffleShape = createRoundedRectShape(1.48, 1.94, 0.12);
  const baffleGeo = new THREE.ExtrudeGeometry(baffleShape, {
    depth: 0.06,
    bevelEnabled: false,
  });
  const baffle = new THREE.Mesh(baffleGeo, baffleMat);
  baffle.position.set(0, 1.16, 0.635);
  rig.add(baffle);

  // Four isolated machined rubber feet
  for (const fx of [-0.56, 0.56]) {
    for (const fz of [-0.38, 0.38]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.09, 24), rubberMat);
      foot.position.set(fx, 0.045, fz);
      rig.add(foot);
    }
  }

  // Top recessed machined volume dial & collar
  const dialWell = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 36), baffleMat);
  dialWell.position.set(0.38, 2.255, 0.08);
  rig.add(dialWell);

  const dialGroup = new THREE.Group();
  dialGroup.position.set(0.38, 2.295, 0.08);
  const dialKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.235, 0.075, 40), dialMat);
  dialGroup.add(dialKnob);
  const dialTick = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.08), copperMat);
  dialTick.position.set(0, 0.042, 0.12);
  dialGroup.add(dialTick);
  rig.add(dialGroup);

  // Rear bass-reflex port & input plate
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.38, 0.03), baffleMat);
  rearPlate.position.set(0, 1.16, -0.675);
  rig.add(rearPlate);

  const bassPort = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.035, 16, 36),
    rubberMat
  );
  bassPort.position.set(0, 1.48, -0.69);
  rig.add(bassPort);

  const portCore = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 28), rubberMat);
  portCore.rotation.x = Math.PI / 2;
  portCore.position.set(0, 1.48, -0.67);
  rig.add(portCore);

  // Acoustic Driver Group (tweeter + copper-cone woofer — revealed smoothly on explode!)
  const wooferGroup = new THREE.Group();
  wooferGroup.position.set(0, 0.88, 0.695);

  const wooferTrim = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.04, 16, 48), cabinetMat);
  wooferGroup.add(wooferTrim);

  const wooferSurround = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 20, 48), rubberMat);
  wooferGroup.add(wooferSurround);

  const wooferCone = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.08, -0.14),
        new THREE.Vector2(0.24, -0.09),
        new THREE.Vector2(0.36, -0.03),
        new THREE.Vector2(0.43, 0.0),
      ],
      48
    ),
    copperMat
  );
  wooferCone.rotation.x = Math.PI / 2;
  wooferGroup.add(wooferCone);

  const dustCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    rubberMat
  );
  dustCap.rotation.x = Math.PI / 2;
  dustCap.position.z = -0.13;
  wooferGroup.add(dustCap);

  // 6 micro perimeter mounting bolts around woofer
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.025, 10), rubberMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(Math.cos(a) * 0.51, Math.sin(a) * 0.51, 0.036);
    wooferGroup.add(screw);
  }
  rig.add(wooferGroup);

  // Upper 1" titanium dome tweeter with waveguide
  const tweeterGroup = new THREE.Group();
  tweeterGroup.position.set(0, 1.78, 0.695);

  const tweeterWaveguide = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.042, 18, 40),
    cabinetMat
  );
  tweeterGroup.add(tweeterWaveguide);

  const tweeterDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    copperMat
  );
  tweeterDome.rotation.x = Math.PI / 2;
  tweeterDome.position.z = -0.02;
  tweeterGroup.add(tweeterDome);
  rig.add(tweeterGroup);

  // Woven acoustic fabric front grille panel
  const grilleShape = createRoundedRectShape(1.48, 1.94, 0.11);
  const grilleGeo = new THREE.ExtrudeGeometry(grilleShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 4,
  });
  const grille = new THREE.Mesh(grilleGeo, grilleMat);
  grille.position.set(0, 1.16, 0.665);
  rig.add(grille);

  // Brushed aluminum perimeter frame on front edge
  const rimFrame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(
      (() => {
        const outer = createRoundedRectShape(1.53, 1.99, 0.13);
        const inner = createRoundedRectShape(1.45, 1.91, 0.10);
        outer.holes.push(inner);
        return outer;
      })(),
      { depth: 0.03, bevelEnabled: false }
    ),
    cabinetMat
  );
  rimFrame.position.set(0, 1.16, 0.705);
  rig.add(rimFrame);

  enableShadows(rig);
  groundGroupBottom(rig, 0);

  return {
    group: root,
    shadowScale: [2.45, 1.95],
    defaultCameraPos: [3.1, 1.95, 3.85],
    defaultTarget: [0, 1.14, 0.05],
    applyFinish: (finish) => {
      cabinetMat.color.set(finish.hex);
      cabinetMat.metalness = finish.metalness;
      cabinetMat.roughness = finish.roughness;
      dialMat.color.set(finish.metalHex);
      copperMat.color.set(finish.accentHex);
      // Keep acoustic fabric slightly tinted to complement the finish
      grilleMat.color.set(finish.id === 'graphite' ? '#9ca2ad' : '#d8dde6');
    },
    updateAnimation: (explode, elapsed) => {
      // Top volume dial subtly rotates with interaction
      dialGroup.rotation.y = explode * Math.PI * 1.1 + Math.sin(elapsed * 0.9) * 0.06;

      // Layered acoustic explosion: grille -> tweeter/woofer -> baffle -> cabinet
      grille.position.z = 0.665 + explode * 1.15;
      rimFrame.position.z = 0.705 + explode * 1.15;
      wooferGroup.position.z = 0.695 + explode * 0.42;
      tweeterGroup.position.z = 0.695 + explode * 0.52;

      // Subtle low-frequency woofer pulse when grille is open!
      const excursion = explode > 0.08 ? Math.sin(elapsed * 8.0) * 0.014 * Math.min(explode * 1.5, 1) : 0;
      wooferCone.position.z = excursion;
      dustCap.position.z = -0.13 + excursion;
    },
    dispose: () => disposeGroup(root),
  };
}

export function createProductModel(id: Model3DId, textures: StudioTextures): ProductModelHandle {
  switch (id) {
    case 'headphones':
      return buildHeadphonesModel(textures);
    case 'earbuds':
      return buildEarbudsModel(textures);
    case 'speaker':
      return buildSpeakerModel(textures);
  }
}
