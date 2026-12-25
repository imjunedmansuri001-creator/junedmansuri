import * as THREE from 'three';

export interface StudioTextures {
  brushedLinear: THREE.CanvasTexture;
  brushedRadial: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  wovenFabric: THREE.CanvasTexture;
  wovenBump: THREE.CanvasTexture;
  knurlBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createStudioTextures(maxAnisotropy: number): StudioTextures {
  const rand = seededRandom(4207);

  // 1. Brushed linear aluminum bump map
  const [linC, linCtx] = makeCanvas(512);
  linCtx.fillStyle = '#808080';
  linCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const v = Math.floor(110 + rand() * 36);
    linCtx.fillStyle = `rgb(${v},${v},${v})`;
    linCtx.fillRect(0, y, 512, 1);
    if (rand() > 0.72) {
      const sv = Math.floor(95 + rand() * 68);
      linCtx.fillStyle = `rgba(${sv},${sv},${sv},0.45)`;
      linCtx.fillRect(Math.floor(rand() * 140), y, Math.floor(180 + rand() * 320), 1);
    }
  }
  const brushedLinear = new THREE.CanvasTexture(linC);
  brushedLinear.wrapS = THREE.RepeatWrapping;
  brushedLinear.wrapT = THREE.RepeatWrapping;
  brushedLinear.anisotropy = maxAnisotropy;

  // 2. Brushed radial aluminum bump map (earcup faceplates & dials)
  const [radC, radCtx] = makeCanvas(512);
  radCtx.fillStyle = '#808080';
  radCtx.fillRect(0, 0, 512, 512);
  for (let r = 2; r < 260; r += 1) {
    const v = Math.floor(108 + rand() * 44);
    radCtx.strokeStyle = `rgb(${v},${v},${v})`;
    radCtx.lineWidth = 1.2;
    radCtx.beginPath();
    radCtx.arc(256, 256, r, 0, Math.PI * 2);
    radCtx.stroke();
  }
  const brushedRadial = new THREE.CanvasTexture(radC);
  brushedRadial.anisotropy = maxAnisotropy;

  // 3. Soft leather / memory-foam grain bump map
  const [leaC, leaCtx] = makeCanvas(256);
  leaCtx.fillStyle = '#7e7e7e';
  leaCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rad = 0.8 + rand() * 2.2;
    const v = Math.floor(98 + rand() * 58);
    leaCtx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    leaCtx.beginPath();
    leaCtx.arc(x, y, rad, 0, Math.PI * 2);
    leaCtx.fill();
  }
  const leatherBump = new THREE.CanvasTexture(leaC);
  leatherBump.wrapS = THREE.RepeatWrapping;
  leatherBump.wrapT = THREE.RepeatWrapping;
  leatherBump.repeat.set(3, 3);
  leatherBump.anisotropy = maxAnisotropy;

  // 4. Acoustic woven fabric (albedo + bump) for speaker grille
  const [fabC, fabCtx] = makeCanvas(512);
  const [fabBC, fabBCtx] = makeCanvas(512);
  fabCtx.fillStyle = '#5c626d';
  fabCtx.fillRect(0, 0, 512, 512);
  fabBCtx.fillStyle = '#606060';
  fabBCtx.fillRect(0, 0, 512, 512);

  const step = 8;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const alt = ((x / step) + (y / step)) % 2 === 0;
      const jitter = Math.floor((rand() - 0.5) * 14);
      if (alt) {
        const b = 104 + jitter;
        fabCtx.fillStyle = `rgb(${b - 5},${b},${b + 8})`;
        fabCtx.fillRect(x + 1, y + 2, step - 2, step - 4);
        fabBCtx.fillStyle = '#cfcfcf';
        fabBCtx.fillRect(x + 1, y + 2, step - 2, step - 4);
      } else {
        const b = 82 + jitter;
        fabCtx.fillStyle = `rgb(${b - 4},${b},${b + 7})`;
        fabCtx.fillRect(x + 2, y + 1, step - 4, step - 2);
        fabBCtx.fillStyle = '#ababab';
        fabBCtx.fillRect(x + 2, y + 1, step - 4, step - 2);
      }
    }
  }
  const wovenFabric = new THREE.CanvasTexture(fabC);
  wovenFabric.colorSpace = THREE.SRGBColorSpace;
  wovenFabric.wrapS = THREE.RepeatWrapping;
  wovenFabric.wrapT = THREE.RepeatWrapping;
  wovenFabric.repeat.set(3.5, 4.2);
  wovenFabric.anisotropy = maxAnisotropy;

  const wovenBump = new THREE.CanvasTexture(fabBC);
  wovenBump.wrapS = THREE.RepeatWrapping;
  wovenBump.wrapT = THREE.RepeatWrapping;
  wovenBump.repeat.set(3.5, 4.2);
  wovenBump.anisotropy = maxAnisotropy;

  // 5. Machined knurl bump map for rotary dials
  const [knC, knCtx] = makeCanvas(256);
  knCtx.fillStyle = '#757575';
  knCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 6) {
    const grad = knCtx.createLinearGradient(x, 0, x + 6, 0);
    grad.addColorStop(0, '#444444');
    grad.addColorStop(0.5, '#eaeaea');
    grad.addColorStop(1, '#444444');
    knCtx.fillStyle = grad;
    knCtx.fillRect(x, 0, 6, 256);
  }
  const knurlBump = new THREE.CanvasTexture(knC);
  knurlBump.wrapS = THREE.RepeatWrapping;
  knurlBump.wrapT = THREE.RepeatWrapping;
  knurlBump.repeat.set(3, 1);
  knurlBump.anisotropy = maxAnisotropy;

  // 6. Soft radial contact shadow plane
  const [shC, shCtx] = makeCanvas(512);
  const shGrad = shCtx.createRadialGradient(256, 256, 18, 256, 256, 248);
  shGrad.addColorStop(0, 'rgba(20, 24, 30, 0.56)');
  shGrad.addColorStop(0.38, 'rgba(20, 24, 30, 0.28)');
  shGrad.addColorStop(0.72, 'rgba(20, 24, 30, 0.08)');
  shGrad.addColorStop(1, 'rgba(20, 24, 30, 0.0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 512, 512);
  const contactShadow = new THREE.CanvasTexture(shC);

  return {
    brushedLinear,
    brushedRadial,
    leatherBump,
    wovenFabric,
    wovenBump,
    knurlBump,
    contactShadow,
    dispose: () => {
      brushedLinear.dispose();
      brushedRadial.dispose();
      leatherBump.dispose();
      wovenFabric.dispose();
      wovenBump.dispose();
      knurlBump.dispose();
      contactShadow.dispose();
    },
  };
}
