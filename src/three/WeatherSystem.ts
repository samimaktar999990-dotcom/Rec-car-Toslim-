import * as THREE from 'three';
import { WeatherType } from '../types/game';

export interface WeatherRig {
  dirLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  fog: THREE.FogExp2;
  rainSystem?: THREE.Points;
  update: (playerX: number, playerZ: number, dt: number) => void;
  dispose: () => void;
}

export class WeatherSystem {
  public static applyWeather(scene: THREE.Scene, type: WeatherType, isSoftwareGl: boolean): WeatherRig {
    let skyColor: number;
    let groundColor: number;
    let dirLightColor: number;
    let dirIntensity: number;
    let fogColor: number;
    let fogDensity: number;

    switch (type) {
      case 'sunset':
        skyColor = 0xff5533;
        groundColor = 0x221133;
        dirLightColor = 0xffaa55;
        dirIntensity = 1.6;
        fogColor = 0x5a2d48;
        fogDensity = 0.0035;
        break;
      case 'night':
        skyColor = 0x050814;
        groundColor = 0x020308;
        dirLightColor = 0x4466aa;
        dirIntensity = 0.6;
        fogColor = 0x070b18;
        fogDensity = 0.004;
        break;
      case 'rain':
        skyColor = 0x252c38;
        groundColor = 0x121720;
        dirLightColor = 0x8899aa;
        dirIntensity = 0.9;
        fogColor = 0x1c2430;
        fogDensity = 0.0055;
        break;
      case 'fog':
        skyColor = 0x94a3b8;
        groundColor = 0x475569;
        dirLightColor = 0xcfd8dc;
        dirIntensity = 0.9;
        fogColor = 0x94a3b8;
        fogDensity = 0.012;
        break;
      case 'day':
      default:
        skyColor = 0x87ceeb;
        groundColor = 0x223322;
        dirLightColor = 0xfff8ee;
        dirIntensity = 1.8;
        fogColor = 0x9fd2ea;
        fogDensity = 0.0022;
        break;
    }

    scene.background = new THREE.Color(fogColor);
    const fog = new THREE.FogExp2(fogColor, fogDensity);
    scene.fog = fog;

    // Hemisphere Light (Sky vs Ground contrast)
    const hemiLight = new THREE.HemisphereLight(skyColor, groundColor, 0.9);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    // Directional Key Light
    const dirLight = new THREE.DirectionalLight(dirLightColor, dirIntensity);
    dirLight.position.set(type === 'sunset' ? 60 : 40, 80, 50);

    if (!isSoftwareGl) {
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.camera.near = 10;
      dirLight.shadow.camera.far = 250;
      const d = 45;
      dirLight.shadow.camera.left = -d;
      dirLight.shadow.camera.right = d;
      dirLight.shadow.camera.top = d;
      dirLight.shadow.camera.bottom = -d;
      dirLight.shadow.bias = -0.0005;
      dirLight.shadow.normalBias = 0.02;
    }
    scene.add(dirLight);

    // Rain particles system if weather is 'rain'
    let rainSystem: THREE.Points | undefined;
    let rainPositions: Float32Array | undefined;
    const rainCount = 1800;

    if (type === 'rain') {
      const rainGeo = new THREE.BufferGeometry();
      rainPositions = new Float32Array(rainCount * 3);

      for (let i = 0; i < rainCount; i++) {
        rainPositions[i * 3] = (Math.random() - 0.5) * 80;
        rainPositions[i * 3 + 1] = Math.random() * 35;
        rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 120;
      }

      rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));

      const rainMat = new THREE.PointsMaterial({
        color: 0x93c5fd,
        size: 0.22,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      });

      rainSystem = new THREE.Points(rainGeo, rainMat);
      scene.add(rainSystem);
    }

    const update = (playerX: number, playerZ: number, dt: number) => {
      // Keep key light tracking near player for shadow fidelity
      dirLight.position.x = playerX + (type === 'sunset' ? 60 : 40);
      dirLight.position.z = playerZ + 50;
      dirLight.target.position.set(playerX, 0, playerZ);
      dirLight.target.updateMatrixWorld();

      // Rain drop animation
      if (rainSystem && rainPositions) {
        rainSystem.position.set(playerX, 0, playerZ);
        const posAttr = rainSystem.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;

        for (let i = 0; i < rainCount; i++) {
          arr[i * 3 + 1] -= 55 * dt; // fall down
          if (arr[i * 3 + 1] < 0) {
            arr[i * 3 + 1] = 30 + Math.random() * 5;
          }
        }
        posAttr.needsUpdate = true;
      }
    };

    const dispose = () => {
      scene.remove(hemiLight);
      scene.remove(dirLight);
      if (rainSystem) {
        scene.remove(rainSystem);
        rainSystem.geometry.dispose();
      }
    };

    return {
      dirLight,
      hemiLight,
      fog,
      rainSystem,
      update,
      dispose,
    };
  }
}
