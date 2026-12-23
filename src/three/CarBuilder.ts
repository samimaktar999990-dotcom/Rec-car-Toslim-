import * as THREE from 'three';
import { CarStats } from '../types/game';
import { TextureGenerator } from './TextureGenerator';

export interface BuiltCar {
  root: THREE.Group;
  wheels: THREE.Mesh[];
  frontWheelPivots: THREE.Group[];
  brakeLights: THREE.Mesh[];
  headlights: THREE.Mesh[];
  nitroFlames: THREE.Mesh[];
  bodyMaterial: THREE.MeshStandardMaterial;
  updateAnimation: (speedKmH: number, steerAngle: number, isBraking: boolean, isNitro: boolean, dt: number) => void;
}

export class CarBuilder {
  public static buildCar(carStats: CarStats, customColor?: string): BuiltCar {
    const root = new THREE.Group();
    const wheels: THREE.Mesh[] = [];
    const frontWheelPivots: THREE.Group[] = [];
    const brakeLights: THREE.Mesh[] = [];
    const headlights: THREE.Mesh[] = [];
    const nitroFlames: THREE.Mesh[] = [];

    const carColor = customColor || carStats.color;

    // 1. PBR Materials with high contrast roughness/metalness
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(carColor),
      metalness: 0.65,
      roughness: 0.22,
      envMapIntensity: 1.2,
    });

    const carbonMaterial = new THREE.MeshStandardMaterial({
      color: 0x111116,
      roughness: 0.55,
      metalness: 0.35,
      map: TextureGenerator.getCarbonTexture(),
    });

    const glassMaterial = new THREE.MeshStandardMaterial({
      color: 0x050d18,
      metalness: 0.85,
      roughness: 0.08,
      transparent: true,
      opacity: 0.78,
    });

    const tireMaterial = new THREE.MeshStandardMaterial({
      color: 0x18181c,
      roughness: 0.85,
      metalness: 0.05,
    });

    const rimMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.92,
      roughness: 0.12,
    });

    const brakeLightMaterial = new THREE.MeshStandardMaterial({
      color: 0x7f0909,
      emissive: new THREE.Color(0xff1111),
      emissiveIntensity: 0.8,
      roughness: 0.3,
    });

    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0xafeeee),
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });

    const exhaustMaterial = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      metalness: 0.95,
      roughness: 0.2,
    });

    const nitroFlameMaterial = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });

    // 2. Main Aerodynamic Chassis Hull (Primary Silhouette)
    const chassisGeo = new THREE.BoxGeometry(2.1, 0.58, 4.5);
    const chassis = new THREE.Mesh(chassisGeo, bodyMaterial);
    chassis.position.y = 0.52;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    root.add(chassis);

    // Front Sloped Hood Nose
    const noseGeo = new THREE.BoxGeometry(2.0, 0.38, 1.3);
    const nose = new THREE.Mesh(noseGeo, bodyMaterial);
    nose.position.set(0, 0.44, -1.9);
    nose.rotation.x = 0.08;
    nose.castShadow = true;
    root.add(nose);

    // Front Splitter / Carbon Ground Effect
    const splitterGeo = new THREE.BoxGeometry(2.18, 0.08, 1.2);
    const splitter = new THREE.Mesh(splitterGeo, carbonMaterial);
    splitter.position.set(0, 0.22, -2.05);
    root.add(splitter);

    // 3. Cabin / Cockpit Roof (Secondary Read)
    const cabinGeo = new THREE.BoxGeometry(1.68, 0.58, 2.2);
    const cabin = new THREE.Mesh(cabinGeo, glassMaterial);
    cabin.position.set(0, 0.98, -0.05);
    cabin.castShadow = true;
    root.add(cabin);

    // Roof Panel
    const roofGeo = new THREE.BoxGeometry(1.58, 0.08, 1.9);
    const roof = new THREE.Mesh(roofGeo, bodyMaterial);
    roof.position.set(0, 1.28, -0.05);
    root.add(roof);

    // Side Mirrors
    const mirrorGeo = new THREE.BoxGeometry(0.32, 0.14, 0.2);
    const leftMirror = new THREE.Mesh(mirrorGeo, carbonMaterial);
    leftMirror.position.set(-1.08, 0.88, -0.6);
    root.add(leftMirror);

    const rightMirror = new THREE.Mesh(mirrorGeo, carbonMaterial);
    rightMirror.position.set(1.08, 0.88, -0.6);
    root.add(rightMirror);

    // 4. Rear Spoiler Wing
    const wingGeo = new THREE.BoxGeometry(2.2, 0.08, 0.6);
    const wing = new THREE.Mesh(wingGeo, carbonMaterial);
    wing.position.set(0, 1.15, 2.05);
    wing.rotation.x = -0.06;
    wing.castShadow = true;
    root.add(wing);

    // Wing Pylons
    const pylonGeo = new THREE.BoxGeometry(0.08, 0.45, 0.35);
    const leftPylon = new THREE.Mesh(pylonGeo, carbonMaterial);
    leftPylon.position.set(-0.65, 0.95, 2.05);
    root.add(leftPylon);

    const rightPylon = new THREE.Mesh(pylonGeo, carbonMaterial);
    rightPylon.position.set(0.65, 0.95, 2.05);
    root.add(rightPylon);

    // Rear Diffuser
    const diffuserGeo = new THREE.BoxGeometry(1.9, 0.18, 0.6);
    const diffuser = new THREE.Mesh(diffuserGeo, carbonMaterial);
    diffuser.position.set(0, 0.26, 2.15);
    root.add(diffuser);

    // 5. Headlights & Taillights
    const headlightGeo = new THREE.BoxGeometry(0.48, 0.14, 0.15);
    const hlLeft = new THREE.Mesh(headlightGeo, headlightMaterial);
    hlLeft.position.set(-0.75, 0.52, -2.48);
    hlLeft.rotation.y = 0.12;
    root.add(hlLeft);
    headlights.push(hlLeft);

    const hlRight = new THREE.Mesh(headlightGeo, headlightMaterial);
    hlRight.position.set(0.75, 0.52, -2.48);
    hlRight.rotation.y = -0.12;
    root.add(hlRight);
    headlights.push(hlRight);

    // Taillight Horizontal Light Bar
    const taillightGeo = new THREE.BoxGeometry(1.9, 0.14, 0.12);
    const tlBar = new THREE.Mesh(taillightGeo, brakeLightMaterial);
    tlBar.position.set(0, 0.62, 2.26);
    root.add(tlBar);
    brakeLights.push(tlBar);

    // 6. Dual Exhaust Pipes & Nitro Flame Emitters
    const exhaustGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.35, 12);
    exhaustGeo.rotateX(Math.PI / 2);

    const flameGeo = new THREE.ConeGeometry(0.18, 1.2, 8);
    flameGeo.rotateX(-Math.PI / 2);

    [-0.55, 0.55].forEach((xPos) => {
      const exhaust = new THREE.Mesh(exhaustGeo, exhaustMaterial);
      exhaust.position.set(xPos, 0.28, 2.28);
      root.add(exhaust);

      const flame = new THREE.Mesh(flameGeo, nitroFlameMaterial);
      flame.position.set(xPos, 0.28, 2.85);
      root.add(flame);
      nitroFlames.push(flame);
    });

    // 7. Alloy Wheels & Rubber Tires (4 Wheels)
    const wheelRadius = 0.42;
    const wheelWidth = 0.34;
    const tireGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 20);
    tireGeo.rotateZ(Math.PI / 2);

    const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.72, wheelRadius * 0.72, wheelWidth + 0.02, 12);
    rimGeo.rotateZ(Math.PI / 2);

    const wheelPositions = [
      { x: -1.06, y: wheelRadius, z: -1.35, isFront: true },
      { x: 1.06, y: wheelRadius, z: -1.35, isFront: true },
      { x: -1.06, y: wheelRadius, z: 1.35, isFront: false },
      { x: 1.06, y: wheelRadius, z: 1.35, isFront: false },
    ];

    wheelPositions.forEach((pos) => {
      const wheelAssembly = new THREE.Group();

      const tire = new THREE.Mesh(tireGeo, tireMaterial);
      tire.castShadow = true;
      wheelAssembly.add(tire);

      const rim = new THREE.Mesh(rimGeo, rimMaterial);
      wheelAssembly.add(rim);

      // Pivot group for front steering vs rear static
      if (pos.isFront) {
        const pivot = new THREE.Group();
        pivot.position.set(pos.x, pos.y, pos.z);
        pivot.add(wheelAssembly);
        root.add(pivot);
        frontWheelPivots.push(pivot);
      } else {
        wheelAssembly.position.set(pos.x, pos.y, pos.z);
        root.add(wheelAssembly);
      }

      wheels.push(tire); // used for rotation tick
    });

    // 8. Ground Contact Shadow Disc
    const shadowGeo = new THREE.PlaneGeometry(2.8, 5.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: TextureGenerator.getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.02, 0);
    root.add(shadow);

    // Animation Tick handler
    const updateAnimation = (
      speedKmH: number,
      steerAngle: number,
      isBraking: boolean,
      isNitro: boolean,
      dt: number
    ) => {
      // Rotate wheels based on road speed
      const angularVelocity = ((speedKmH * 1000) / 3600 / wheelRadius) * dt;
      wheels.forEach((w) => {
        w.rotation.x += angularVelocity;
      });

      // Steer front wheels smoothly
      frontWheelPivots.forEach((pivot) => {
        pivot.rotation.y = steerAngle * 0.45;
      });

      // Brake light emissive glow
      brakeLights.forEach((bl) => {
        const mat = bl.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isBraking ? 2.8 : 0.8;
      });

      // Nitro exhaust flame pulse
      nitroFlames.forEach((flame) => {
        const mat = flame.material as THREE.MeshBasicMaterial;
        if (isNitro) {
          mat.opacity = 0.85 + Math.sin(Date.now() * 0.04) * 0.15;
          const scaleZ = 1.0 + Math.random() * 0.4;
          flame.scale.set(1, 1, scaleZ);
        } else {
          mat.opacity = 0;
        }
      });
    };

    return {
      root,
      wheels,
      frontWheelPivots,
      brakeLights,
      headlights,
      nitroFlames,
      bodyMaterial,
      updateAnimation,
    };
  }
}
