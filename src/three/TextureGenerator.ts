import * as THREE from 'three';

export class TextureGenerator {
  private static roadTexture: THREE.CanvasTexture | null = null;
  private static roadRoughness: THREE.CanvasTexture | null = null;
  private static carbonTexture: THREE.CanvasTexture | null = null;
  private static boostTexture: THREE.CanvasTexture | null = null;
  private static coinTexture: THREE.CanvasTexture | null = null;
  private static barrierTexture: THREE.CanvasTexture | null = null;
  private static shadowTexture: THREE.CanvasTexture | null = null;

  public static getRoadTexture(): THREE.CanvasTexture {
    if (this.roadTexture) return this.roadTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    // Dark asphalt base with subtle aggregate noise
    ctx.fillStyle = '#1c1e22';
    ctx.fillRect(0, 0, 512, 1024);

    // Micro speckle noise
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 1024;
      const shade = Math.floor(Math.random() * 25 + 20);
      ctx.fillStyle = `rgb(${shade},${shade},${shade + 3})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Outer edge solid white lane lines
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, 0, 8, 1024);
    ctx.fillRect(512 - 24, 0, 8, 1024);

    // Red/White curb strips on the far borders
    const curbSteps = 16;
    const curbHeight = 1024 / curbSteps;
    for (let i = 0; i < curbSteps; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#f8fafc';
      ctx.fillRect(0, i * curbHeight, 12, curbHeight);
      ctx.fillRect(500, i * curbHeight, 12, curbHeight);
    }

    // Center dashed white lines (2 dashed lanes dividing 4 car lanes)
    ctx.fillStyle = '#f8fafc';
    const dashLength = 64;
    const dashGap = 64;
    for (let y = 0; y < 1024; y += dashLength + dashGap) {
      // Lane 1 divider
      ctx.fillRect(175, y, 6, dashLength);
      // Lane 2 divider (center yellow line)
      ctx.fillStyle = '#eab308';
      ctx.fillRect(253, y, 6, dashLength);
      // Lane 3 divider
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(331, y, 6, dashLength);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.repeat.set(1, 10);
    this.roadTexture = texture;
    return texture;
  }

  public static getRoadRoughness(): THREE.CanvasTexture {
    if (this.roadRoughness) return this.roadRoughness;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 256, 256);

    // Tire wear grooves (lower roughness = shiny racing line)
    ctx.fillStyle = '#333333';
    ctx.fillRect(60, 0, 40, 256);
    ctx.fillRect(156, 0, 40, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 10);
    this.roadRoughness = texture;
    return texture;
  }

  public static getCarbonTexture(): THREE.CanvasTexture {
    if (this.carbonTexture) return this.carbonTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#111114';
    ctx.fillRect(0, 0, 64, 64);

    ctx.fillStyle = '#222228';
    for (let x = 0; x < 64; x += 8) {
      for (let y = 0; y < 64; y += 8) {
        if ((x / 8 + y / 8) % 2 === 0) {
          ctx.fillRect(x, y, 8, 8);
        }
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    this.carbonTexture = texture;
    return texture;
  }

  public static getBoostPadTexture(): THREE.CanvasTexture {
    if (this.boostTexture) return this.boostTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Transparent background
    ctx.clearRect(0, 0, 256, 512);

    // Glowing cyan/neon chevron arrows pointing forward
    ctx.fillStyle = 'rgba(0, 240, 255, 0.2)';
    ctx.fillRect(20, 20, 216, 472);

    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const arrows = [100, 240, 380];
    arrows.forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(40, y + 50);
      ctx.lineTo(128, y - 40);
      ctx.lineTo(216, y + 50);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(128, y - 40, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    this.boostTexture = texture;
    return texture;
  }

  public static getCoinTexture(): THREE.CanvasTexture {
    if (this.coinTexture) return this.coinTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Gold radial gradient
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 120);
    grad.addColorStop(0, '#fff490');
    grad.addColorStop(0.7, '#f59e0b');
    grad.addColorStop(1, '#b45309');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    // Embossed star / 'T' for Toslim
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 120px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('T', 128, 134);

    ctx.fillStyle = '#fffbeb';
    ctx.fillText('T', 126, 128);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    this.coinTexture = texture;
    return texture;
  }

  public static getBarrierTexture(): THREE.CanvasTexture {
    if (this.barrierTexture) return this.barrierTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    // Yellow and black warning stripes
    const stripeWidth = 32;
    for (let x = 0; x < 256; x += stripeWidth) {
      ctx.fillStyle = (x / stripeWidth) % 2 === 0 ? '#eab308' : '#18181b';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 20, 64);
      ctx.lineTo(x + 20 + stripeWidth, 64);
      ctx.lineTo(x + stripeWidth, 0);
      ctx.closePath();
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.repeat.set(16, 1);
    this.barrierTexture = texture;
    return texture;
  }

  public static getContactShadowTexture(): THREE.CanvasTexture {
    if (this.shadowTexture) return this.shadowTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(128, 256, 40, 128, 256, 240);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.4)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    const texture = new THREE.CanvasTexture(canvas);
    this.shadowTexture = texture;
    return texture;
  }
}
