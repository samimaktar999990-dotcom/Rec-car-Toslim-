import * as THREE from 'three';
import { TrackType, TrackObstacle } from '../types/game';
import { TextureGenerator } from './TextureGenerator';

export interface BuiltTrack {
  group: THREE.Group;
  roadWidth: number;
  trackLength: number;
  obstacles: TrackObstacle[];
  obstacleMeshes: Map<number, THREE.Mesh | THREE.Group>;
  finishLineZ: number;
  updateAnimation: (playerZ: number, dt: number) => void;
  checkPickups: (playerX: number, playerZ: number) => { collectedCoins: number; hitBoostPad: boolean; hitBarrier: boolean };
}

export class TrackBuilder {
  public static buildTrack(type: TrackType, trackLength: number = 2400): BuiltTrack {
    const group = new THREE.Group();
    const roadWidth = 28;
    const roadHalfWidth = roadWidth / 2;
    const finishLineZ = -(trackLength - 200);

    const obstacles: TrackObstacle[] = [];
    const obstacleMeshes = new Map<number, THREE.Mesh | THREE.Group>();

    // 1. Road Surface (PBR with asphalt texture and roughness wear lines)
    const roadGeo = new THREE.PlaneGeometry(roadWidth, trackLength, 1, 120);
    const roadTex = TextureGenerator.getRoadTexture();
    roadTex.repeat.set(1, trackLength / 40);

    const roadRoughness = TextureGenerator.getRoadRoughness();
    roadRoughness.repeat.set(1, trackLength / 40);

    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughnessMap: roadRoughness,
      roughness: 0.75,
      metalness: 0.15,
    });

    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0, -trackLength / 2);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    // 2. Terrain Grounds on both sides
    const terrainWidth = 260;
    const terrainGeo = new THREE.PlaneGeometry(terrainWidth, trackLength, 2, 40);
    const terrainMat = new THREE.MeshStandardMaterial({
      color: type === 'mountain' ? 0x272421 : type === 'city' ? 0x121316 : 0x1c2b18,
      roughness: 0.95,
      metalness: 0.05,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.rotation.x = -Math.PI / 2;
    terrainMesh.position.set(0, -0.05, -trackLength / 2);
    terrainMesh.receiveShadow = true;
    group.add(terrainMesh);

    // 3. Side Guardrails with warning stripes
    const railHeight = 1.0;
    const railGeo = new THREE.BoxGeometry(0.5, railHeight, trackLength);
    const railTex = TextureGenerator.getBarrierTexture();
    railTex.repeat.set(trackLength / 12, 1);

    const railMat = new THREE.MeshStandardMaterial({
      map: railTex,
      metalness: 0.6,
      roughness: 0.35,
    });

    const leftRail = new THREE.Mesh(railGeo, railMat);
    leftRail.position.set(-roadHalfWidth - 0.25, railHeight / 2, -trackLength / 2);
    leftRail.castShadow = true;
    group.add(leftRail);

    const rightRail = new THREE.Mesh(railGeo, railMat);
    rightRail.position.set(roadHalfWidth + 0.25, railHeight / 2, -trackLength / 2);
    rightRail.castShadow = true;
    group.add(rightRail);

    // 4. Street Lights / Gantry Arches
    const poleGeo = new THREE.CylinderGeometry(0.12, 0.15, 7.5, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
    const lampArmGeo = new THREE.BoxGeometry(4.5, 0.15, 0.2);
    const lampHeadGeo = new THREE.BoxGeometry(1.2, 0.25, 0.4);
    const lampLightMat = new THREE.MeshBasicMaterial({ color: 0xfff2a8 });

    const lightInterval = 65;
    for (let z = -50; z > -trackLength; z -= lightInterval) {
      // Left side pole
      const poleLeft = new THREE.Mesh(poleGeo, poleMat);
      poleLeft.position.set(-roadHalfWidth - 1.2, 3.75, z);
      group.add(poleLeft);

      const armLeft = new THREE.Mesh(lampArmGeo, poleMat);
      armLeft.position.set(-roadHalfWidth + 0.9, 7.4, z);
      group.add(armLeft);

      const headLeft = new THREE.Mesh(lampHeadGeo, lampLightMat);
      headLeft.position.set(-roadHalfWidth + 2.8, 7.2, z);
      group.add(headLeft);

      // Right side pole
      const poleRight = new THREE.Mesh(poleGeo, poleMat);
      poleRight.position.set(roadHalfWidth + 1.2, 3.75, z);
      group.add(poleRight);

      const armRight = new THREE.Mesh(lampArmGeo, poleMat);
      armRight.position.set(roadHalfWidth - 0.9, 7.4, z);
      group.add(armRight);

      const headRight = new THREE.Mesh(lampHeadGeo, lampLightMat);
      headRight.position.set(roadHalfWidth - 2.8, 7.2, z);
      group.add(headRight);
    }

    // 5. Environment Specific Scenery
    if (type === 'city') {
      // High-rise skyscrapers with glowing windows
      const buildingCount = 50;
      const bGeo = new THREE.BoxGeometry(1, 1, 1);
      const bMat = new THREE.MeshStandardMaterial({
        color: 0x151822,
        roughness: 0.35,
        metalness: 0.75,
      });

      for (let i = 0; i < buildingCount; i++) {
        const height = 40 + Math.random() * 90;
        const width = 18 + Math.random() * 22;
        const depth = 20 + Math.random() * 30;
        const side = i % 2 === 0 ? -1 : 1;
        const xPos = side * (roadHalfWidth + 28 + Math.random() * 45);
        const zPos = -(Math.random() * (trackLength - 200) + 100);

        const building = new THREE.Mesh(bGeo, bMat);
        building.scale.set(width, height, depth);
        building.position.set(xPos, height / 2, zPos);
        group.add(building);

        // Neon rooftop trim
        const neonTrimGeo = new THREE.BoxGeometry(width + 0.5, 1.2, depth + 0.5);
        const neonColors = [0x00f0ff, 0xff0055, 0x9d00ff, 0x00ff66];
        const neonMat = new THREE.MeshBasicMaterial({
          color: neonColors[i % neonColors.length],
        });
        const neonTrim = new THREE.Mesh(neonTrimGeo, neonMat);
        neonTrim.position.set(xPos, height, zPos);
        group.add(neonTrim);
      }
    } else if (type === 'mountain') {
      // Mountain cliffs and rocks
      const rockGeo = new THREE.DodecahedronGeometry(14, 1);
      const rockMat = new THREE.MeshStandardMaterial({
        color: 0x473c35,
        roughness: 0.9,
        metalness: 0.1,
        flatShading: true,
      });

      for (let z = -60; z > -trackLength; z -= 55) {
        // Left cliff
        const rockL = new THREE.Mesh(rockGeo, rockMat);
        rockL.scale.set(1.4, 2.5, 2.0);
        rockL.position.set(-roadHalfWidth - 18 - Math.random() * 10, 15, z);
        rockL.rotation.set(Math.random(), Math.random(), Math.random());
        group.add(rockL);

        // Right cliff
        const rockR = new THREE.Mesh(rockGeo, rockMat);
        rockR.scale.set(1.4, 2.8, 2.2);
        rockR.position.set(roadHalfWidth + 20 + Math.random() * 10, 16, z);
        rockR.rotation.set(Math.random(), Math.random(), Math.random());
        group.add(rockR);
      }
    }

    // 6. Tunnel Section (between z = -700 and z = -1050)
    const tunnelLength = 350;
    const tunnelStartZ = -700;
    const tunnelGeo = new THREE.CylinderGeometry(roadHalfWidth + 2, roadHalfWidth + 2, tunnelLength, 24, 1, true, 0, Math.PI);
    tunnelGeo.rotateZ(Math.PI / 2);
    tunnelGeo.rotateY(Math.PI / 2);

    const tunnelMat = new THREE.MeshStandardMaterial({
      color: 0x22222a,
      roughness: 0.8,
      metalness: 0.2,
      side: THREE.BackSide,
    });

    const tunnelMesh = new THREE.Mesh(tunnelGeo, tunnelMat);
    tunnelMesh.position.set(0, 0, tunnelStartZ - tunnelLength / 2);
    group.add(tunnelMesh);

    // Neon tube ribs inside tunnel
    const ringGeo = new THREE.TorusGeometry(roadHalfWidth + 1.8, 0.25, 8, 24, Math.PI);
    ringGeo.rotateY(Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

    for (let tz = tunnelStartZ - 25; tz > tunnelStartZ - tunnelLength; tz -= 35) {
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(0, 0, tz);
      group.add(ring);
    }

    // 7. Start & Finish Line Overhead Gantries
    const createGantry = (zPos: number, title: string) => {
      const gantryGroup = new THREE.Group();
      gantryGroup.position.set(0, 0, zPos);

      // Support pillars
      const pL = new THREE.Mesh(poleGeo, poleMat);
      pL.scale.set(1.5, 1.2, 1.5);
      pL.position.set(-roadHalfWidth - 0.5, 4.5, 0);
      gantryGroup.add(pL);

      const pR = new THREE.Mesh(poleGeo, poleMat);
      pR.scale.set(1.5, 1.2, 1.5);
      pR.position.set(roadHalfWidth + 0.5, 4.5, 0);
      gantryGroup.add(pR);

      // Overhead cross truss
      const trussGeo = new THREE.BoxGeometry(roadWidth + 4, 1.8, 1.2);
      const trussMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 });
      const truss = new THREE.Mesh(trussGeo, trussMat);
      truss.position.set(0, 8.2, 0);
      gantryGroup.add(truss);

      // Banner Canvas
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, 512, 128);

      // Checkerboard edge
      for (let x = 0; x < 512; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? '#000000' : '#ffffff';
        ctx.fillRect(x, 0, 32, 24);
        ctx.fillRect(x, 104, 32, 24);
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 64);

      const bannerTex = new THREE.CanvasTexture(canvas);
      bannerTex.colorSpace = THREE.SRGBColorSpace;
      const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex });
      const bannerGeo = new THREE.PlaneGeometry(16, 4);

      const frontBanner = new THREE.Mesh(bannerGeo, bannerMat);
      frontBanner.position.set(0, 8.2, 0.65);
      gantryGroup.add(frontBanner);

      const backBanner = new THREE.Mesh(bannerGeo, bannerMat);
      backBanner.position.set(0, 8.2, -0.65);
      backBanner.rotation.y = Math.PI;
      gantryGroup.add(backBanner);

      group.add(gantryGroup);
    };

    createGantry(-15, 'START LINE');
    createGantry(finishLineZ, 'FINISH LINE');

    // 8. Place Pickups & Obstacles along the track
    let obstacleId = 1;

    // Boost Pads
    const boostPadGeo = new THREE.PlaneGeometry(4.2, 9.0);
    const boostPadMat = new THREE.MeshBasicMaterial({
      map: TextureGenerator.getBoostPadTexture(),
      transparent: true,
      depthWrite: false,
    });

    for (let z = -120; z > finishLineZ + 80; z -= 220) {
      const laneOffsets = [-8, 0, 8];
      const padX = laneOffsets[Math.floor(Math.random() * laneOffsets.length)];
      const padMesh = new THREE.Mesh(boostPadGeo, boostPadMat);
      padMesh.rotation.x = -Math.PI / 2;
      padMesh.position.set(padX, 0.03, z);
      group.add(padMesh);

      const id = obstacleId++;
      obstacles.push({ id, type: 'boost_pad', x: padX, y: 0, z });
      obstacleMeshes.set(id, padMesh);
    }

    // Gold Coins
    const coinGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.18, 16);
    coinGeo.rotateZ(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      map: TextureGenerator.getCoinTexture(),
      metalness: 0.85,
      roughness: 0.15,
      emissive: new THREE.Color(0xd97706),
      emissiveIntensity: 0.35,
    });

    for (let z = -70; z > finishLineZ + 50; z -= 80) {
      const laneX = [-7, -3.5, 0, 3.5, 7][Math.floor(Math.random() * 5)];
      // Arc of 3 coins
      for (let c = 0; c < 3; c++) {
        const coinZ = z - c * 7;
        const coinMesh = new THREE.Mesh(coinGeo, coinMat);
        coinMesh.position.set(laneX, 1.1, coinZ);
        group.add(coinMesh);

        const id = obstacleId++;
        obstacles.push({ id, type: 'coin', x: laneX, y: 1.1, z: coinZ, collected: false });
        obstacleMeshes.set(id, coinMesh);
      }
    }

    // Road Barrier Obstacles
    const barrierGeo = new THREE.BoxGeometry(3.2, 1.1, 0.9);
    const barrierMat = new THREE.MeshStandardMaterial({
      map: TextureGenerator.getBarrierTexture(),
      roughness: 0.4,
      metalness: 0.3,
    });

    for (let z = -200; z > finishLineZ + 120; z -= 190) {
      const barX = (Math.random() * 14) - 7;
      const barMesh = new THREE.Mesh(barrierGeo, barrierMat);
      barMesh.position.set(barX, 0.55, z);
      barMesh.castShadow = true;
      group.add(barMesh);

      const id = obstacleId++;
      obstacles.push({ id, type: 'barrier', x: barX, y: 0.55, z });
      obstacleMeshes.set(id, barMesh);
    }

    // Animations (spinning coins)
    const updateAnimation = (_playerZ: number, dt: number) => {
      obstacles.forEach((obs) => {
        if (obs.type === 'coin' && !obs.collected) {
          const mesh = obstacleMeshes.get(obs.id);
          if (mesh) {
            mesh.rotation.y += 3.5 * dt;
          }
        }
      });
    };

    // Collision & pickup check
    const checkPickups = (playerX: number, playerZ: number) => {
      let collectedCoins = 0;
      let hitBoostPad = false;
      let hitBarrier = false;

      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (obs.collected) continue;

        const dz = Math.abs(obs.z - playerZ);
        const dx = Math.abs(obs.x - playerX);

        if (obs.type === 'coin') {
          if (dz < 2.5 && dx < 2.2) {
            obs.collected = true;
            collectedCoins++;
            const mesh = obstacleMeshes.get(obs.id);
            if (mesh) mesh.visible = false;
          }
        } else if (obs.type === 'boost_pad') {
          if (dz < 3.8 && dx < 2.6) {
            hitBoostPad = true;
          }
        } else if (obs.type === 'barrier') {
          if (dz < 2.4 && dx < 2.2) {
            hitBarrier = true;
            obs.collected = true; // hit once
            const mesh = obstacleMeshes.get(obs.id);
            if (mesh) {
              mesh.position.y += 0.5;
              mesh.rotation.z += 0.6;
            }
          }
        }
      }

      return { collectedCoins, hitBoostPad, hitBarrier };
    };

    return {
      group,
      roadWidth,
      trackLength,
      obstacles,
      obstacleMeshes,
      finishLineZ,
      updateAnimation,
      checkPickups,
    };
  }
}
