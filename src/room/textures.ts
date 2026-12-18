import * as THREE from 'three';
import { PROFILE } from '../data/profile';
import type { LightingMode } from './roomState';

export interface WoodTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface LiveMonitorCanvas {
  texture: THREE.CanvasTexture;
  update: (timeSec: number, lightingMode: LightingMode) => void;
}

export interface LiveWindowSky {
  texture: THREE.CanvasTexture;
  setMode: (mode: LightingMode) => void;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createOakFloorTextures(anisotropy: number): WoodTextureSet {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  const planks = 6;
  const plankH = size / planks;

  for (let row = 0; row < planks; row += 1) {
    const y = row * plankH;
    const toneShift = (row % 3 === 0 ? -9 : row % 2 === 0 ? 7 : 0) + ((row * 17) % 11) - 5;
    const baseR = 132 + toneShift;
    const baseG = 96 + Math.round(toneShift * 0.72);
    const baseB = 64 + Math.round(toneShift * 0.45);
    cCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    cCtx.fillRect(0, y, size, plankH);

    bCtx.fillStyle = 'rgb(140,140,140)';
    bCtx.fillRect(0, y, size, plankH);

    const roughBase = 128 + ((row * 29) % 36);
    rCtx.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`;
    rCtx.fillRect(0, y, size, plankH);

    // Subtle organic wood grain streaks
    for (let i = 0; i < 42; i += 1) {
      const gy = y + (i / 42) * plankH;
      const alpha = 0.04 + ((i * 13 + row * 7) % 10) * 0.012;
      cCtx.strokeStyle =
        i % 2 === 0 ? `rgba(58,36,20,${alpha})` : `rgba(182,140,98,${alpha * 0.8})`;
      cCtx.lineWidth = 1 + (i % 3) * 0.5;
      cCtx.beginPath();
      cCtx.moveTo(0, gy);
      for (let x = 0; x <= size; x += 64) {
        const wave = Math.sin((x / size) * Math.PI * 2 + row * 1.4 + i * 0.3) * 2.2;
        cCtx.lineTo(x, gy + wave);
      }
      cCtx.stroke();

      bCtx.strokeStyle = `rgba(90,90,90,${alpha * 1.6})`;
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.moveTo(0, gy);
      bCtx.lineTo(size, gy + Math.sin(i + row) * 1.2);
      bCtx.stroke();
    }

    // Horizontal seam
    cCtx.fillStyle = 'rgba(42,27,16,0.65)';
    cCtx.fillRect(0, y, size, 2);
    bCtx.fillStyle = 'rgb(30,30,30)';
    bCtx.fillRect(0, y, size, 2);
    rCtx.fillStyle = 'rgb(215,215,215)';
    rCtx.fillRect(0, y, size, 2);

    // Vertical end joint staggered per row
    const jointX = ((row * 197 + 120) % (size - 80)) + 40;
    cCtx.fillStyle = 'rgba(42,27,16,0.5)';
    cCtx.fillRect(jointX, y, 2, plankH);
    bCtx.fillStyle = 'rgb(40,40,40)';
    bCtx.fillRect(jointX, y, 2, plankH);
    rCtx.fillStyle = 'rgb(210,210,210)';
    rCtx.fillRect(jointX, y, 2, plankH);
  }

  return {
    map: finalizeColorTexture(colorCanvas, anisotropy, [3, 3]),
    bumpMap: finalizeDataTexture(bumpCanvas, anisotropy, [3, 3]),
    roughnessMap: finalizeDataTexture(roughCanvas, anisotropy, [3, 3]),
  };
}

export function createPlasterWallTexture(anisotropy: number, baseHex: string): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = size;
  c.height = b.height = size;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, size, size);

  let seed = 1337 + baseHex.charCodeAt(1) * 31 + baseHex.charCodeAt(3) * 17;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = 0; i < 2400; i += 1) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const w = 1 + Math.floor(rand() * 3);
    const h = 1 + Math.floor(rand() * 3);
    const light = rand() > 0.5;
    ctx.fillStyle = light ? 'rgba(255,250,244,0.022)' : 'rgba(0,0,0,0.024)';
    ctx.fillRect(x, y, w, h);
    bCtx.fillStyle = light ? 'rgba(150,150,150,0.18)' : 'rgba(108,108,108,0.18)';
    bCtx.fillRect(x, y, w, h);
  }

  return {
    map: finalizeColorTexture(c, anisotropy, [2, 2]),
    bumpMap: finalizeDataTexture(b, anisotropy, [2, 2]),
  };
}

export function createRugTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#393733';
  ctx.fillRect(0, 0, w, h);

  // Woven crosshatch
  for (let y = 0; y < h; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(220,210,196,0.06)' : 'rgba(20,18,16,0.08)';
    ctx.fillRect(0, y, w, 3);
  }
  for (let x = 0; x < w; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? 'rgba(220,210,196,0.04)' : 'rgba(20,18,16,0.06)';
    ctx.fillRect(x, 0, 2, h);
  }

  // Subtle architectural border
  ctx.strokeStyle = 'rgba(217,130,43,0.42)';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  ctx.strokeStyle = 'rgba(244,239,232,0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  // Minimal geometric center diamond motif
  ctx.strokeStyle = 'rgba(217,130,43,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2, 86);
  ctx.lineTo(w - 110, h / 2);
  ctx.lineTo(w / 2, h - 86);
  ctx.lineTo(110, h / 2);
  ctx.closePath();
  ctx.stroke();

  return finalizeColorTexture(canvas, anisotropy);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.05,
    size / 2,
    size / 2,
    size * 0.49,
  );
  grad.addColorStop(0, 'rgba(0,0,0,0.58)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.24)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPrimaryMonitorTexture(anisotropy: number): LiveMonitorCanvas {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;
  const tex = finalizeColorTexture(canvas, anisotropy);

  const codeLines = [
    'public class DeveloperProfile {',
    '  private final String name = "Michael Balyan";',
    '  private final String role = "Software Developer";',
    '  private final String focus = "Vibe Coding · AI";',
    '  private final String school = "YSCI (2023-2027)";',
    '  private final String city = "Yerevan, Armenia";',
    '',
    '  public String[] coreStack() {',
    '    return new String[] { "Java", "C#", "Spring Boot", "MySQL", "MongoDB" };',
    '  }',
    '}',
  ];

  const update = (timeSec: number, lightingMode: LightingMode) => {
    const isDay = lightingMode === 'day';
    ctx.fillStyle = isDay ? '#12171e' : '#0f131a';
    ctx.fillRect(0, 0, 1024, 576);

    // Subtle top window chrome
    ctx.fillStyle = '#1b222c';
    ctx.fillRect(0, 0, 1024, 42);
    ctx.fillStyle = '#d9822b';
    ctx.beginPath();
    ctx.arc(28, 21, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#627285';
    ctx.beginPath();
    ctx.arc(50, 21, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(72, 21, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#a9b7c6';
    ctx.fillText('DeveloperProfile.java — Yerevan Studio', 105, 27);

    // Hero name & profession banner
    ctx.fillStyle = '#171d26';
    ctx.fillRect(36, 68, 952, 146);
    ctx.strokeStyle = 'rgba(217,130,43,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 68, 952, 146);

    ctx.font = '700 54px "Bricolage Grotesque", sans-serif';
    ctx.fillStyle = '#f5f0e8';
    ctx.fillText(PROFILE.displayName, 66, 134);

    ctx.font = '500 26px "DM Sans", sans-serif';
    ctx.fillStyle = '#e59a4b';
    ctx.fillText(`${PROFILE.role}  ·  ${PROFILE.specialty}  ·  ${PROFILE.location}`, 66, 180);

    // Code block with gentle cursor blink
    ctx.font = '400 21px "JetBrains Mono", monospace';
    codeLines.forEach((line, idx) => {
      const y = 266 + idx * 28;
      ctx.fillStyle = '#4e5d6e';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 44, y);

      if (line.includes('class ') || line.includes('public ') || line.includes('private ') || line.includes('return ')) {
        ctx.fillStyle = '#8ecae6';
      } else if (line.includes('"')) {
        ctx.fillStyle = '#e9b872';
      } else {
        ctx.fillStyle = '#d8dee9';
      }
      ctx.fillText(line, 92, y);
    });

    // Blinking cursor
    if (Math.floor(timeSec * 2) % 2 === 0) {
      ctx.fillStyle = '#d9822b';
      ctx.fillRect(108, 266 + codeLines.length * 28 - 18, 12, 22);
    }

    tex.needsUpdate = true;
  };

  update(0, 'night');
  return { texture: tex, update };
}

export function createSecondaryMonitorTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#11161d';
  ctx.fillRect(0, 0, 512, 768);

  ctx.fillStyle = '#1a222c';
  ctx.fillRect(0, 0, 512, 54);
  ctx.font = '600 22px "DM Sans", sans-serif';
  ctx.fillStyle = '#f4efe8';
  ctx.fillText('Projects & Games', 28, 35);

  const cards = [
    { title: 'AirSlash', sub: 'AI-Built Web Game', accent: '#e07a3d', tag: 'PLAY LIVE' },
    { title: '2048 Flow', sub: 'AI-Built Puzzle', accent: '#56a3a6', tag: 'PLAY LIVE' },
    { title: 'Tic-Tac-Toe AI', sub: 'Java · Smart Engine', accent: '#d9b44a', tag: 'GITHUB' },
    { title: '2048 Clone', sub: 'Java · Matrix OOP', accent: '#9bb1d6', tag: 'GITHUB' },
  ];

  cards.forEach((card, i) => {
    const y = 84 + i * 142;
    ctx.fillStyle = '#19212a';
    ctx.fillRect(28, y, 456, 118);
    ctx.strokeStyle = 'rgba(244,239,232,0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, y, 456, 118);

    ctx.fillStyle = card.accent;
    ctx.fillRect(28, y, 8, 118);

    ctx.font = '700 30px "Bricolage Grotesque", sans-serif';
    ctx.fillStyle = '#f5f0e8';
    ctx.fillText(card.title, 58, y + 48);

    ctx.font = '400 20px "DM Sans", sans-serif';
    ctx.fillStyle = '#a8b3c0';
    ctx.fillText(card.sub, 58, y + 84);

    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.fillStyle = card.accent;
    ctx.fillText(card.tag, 358, y + 66);
  });

  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#8b99a8';
  ctx.fillText('github.com/MichaelBalyan', 112, 704);
  ctx.fillStyle = '#d9822b';
  ctx.fillText('Click to open project links', 118, 734);

  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * Miniature faithful replica of Michael's attached Java CV PDF layout
 * for the acrylic stand on the desk.
 */
export function createCvStandTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 640;
  const h = 900;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // White main sheet
  ctx.fillStyle = '#f8f9fb';
  ctx.fillRect(0, 0, w, h);

  // Navy left column matching attached PDF
  ctx.fillStyle = '#07214d';
  ctx.fillRect(0, 0, 240, h);

  // Top light-grey header band on right
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(240, 0, w - 240, 128);

  // Circular portrait frame on navy sidebar
  ctx.fillStyle = '#dbe3ee';
  ctx.beginPath();
  ctx.arc(120, 96, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f2f63';
  ctx.font = '700 40px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MB', 120, 110);
  ctx.textAlign = 'left';

  // Sidebar content
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px "DM Sans", sans-serif';
  ctx.fillText('ABOUT ME', 24, 198);
  ctx.fillStyle = '#d5dfed';
  ctx.font = '400 13px "DM Sans", sans-serif';
  const aboutLines = [
    'Detail-oriented Software',
    'Developer with strong',
    'foundation in Java, OOP',
    'and C#. Passionate about',
    'AI technologies & clean',
    'algorithmic solutions.',
  ];
  aboutLines.forEach((line, i) => ctx.fillText(line, 24, 224 + i * 20));

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px "DM Sans", sans-serif';
  ctx.fillText('CONTACTS', 24, 390);
  ctx.fillStyle = '#d5dfed';
  ctx.font = '400 12.5px "DM Sans", sans-serif';
  ctx.fillText('+374 99011989', 24, 418);
  ctx.fillText('balyan.michael@gmail.com', 24, 440);
  ctx.fillText('Yerevan, Melkumov str.', 24, 462);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px "DM Sans", sans-serif';
  ctx.fillText('LANGUAGES', 24, 536);
  ctx.fillStyle = '#d5dfed';
  ctx.font = '400 13px "DM Sans", sans-serif';
  ctx.fillText('Armenian: Native', 24, 566);
  ctx.fillText('English: B1', 24, 592);
  ctx.fillText('Russian: Elementary', 24, 618);

  // Subtle badge at bottom of sidebar
  ctx.fillStyle = 'rgba(217,130,43,0.92)';
  ctx.fillRect(24, 818, 192, 42);
  ctx.fillStyle = '#111111';
  ctx.font = '700 14px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CLICK TO OPEN PDF', 120, 844);
  ctx.textAlign = 'left';

  // Right column header
  ctx.fillStyle = '#111827';
  ctx.font = '700 34px "Bricolage Grotesque", sans-serif';
  ctx.fillText('MICHAEL BALYAN', 268, 60);
  ctx.fillStyle = '#374151';
  ctx.font = '600 19px "DM Sans", sans-serif';
  ctx.fillText('Software Developer · Java', 268, 94);

  // Links
  ctx.fillStyle = '#1f2937';
  ctx.font = '500 13px "DM Sans", sans-serif';
  ctx.fillText('GitHub: github.com/MichaelBalyan', 268, 166);
  ctx.fillText('LinkedIn: mikayel-balyan-285b9a413', 268, 190);

  // Education
  ctx.fillStyle = '#07214d';
  ctx.font = '700 20px "DM Sans", sans-serif';
  ctx.fillText('Education', 268, 250);
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(268, 260, 344, 2);
  ctx.fillStyle = '#111827';
  ctx.font = '700 14px "DM Sans", sans-serif';
  ctx.fillText('YEREVAN STATE COLLEGE', 268, 288);
  ctx.fillText('OF INFORMATICS (YSCI)', 268, 308);
  ctx.fillStyle = '#4b5563';
  ctx.font = '400 13.5px "DM Sans", sans-serif';
  ctx.fillText('Vocational Degree · 2023 – Present (2027)', 268, 332);

  // Tech Stack
  ctx.fillStyle = '#07214d';
  ctx.font = '700 20px "DM Sans", sans-serif';
  ctx.fillText('Tech Stack', 268, 400);
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(268, 410, 344, 2);
  ctx.fillStyle = '#1f2937';
  ctx.font = '400 13.5px "DM Sans", sans-serif';
  const stackRows = [
    '• Java, C#, HTML5, CSS3, JavaScript',
    '• Spring Boot (currently learning)',
    '• MySQL, MongoDB, Git, GitHub',
    '• IntelliJ, VS Code, Visual Studio',
    '• OOP, SRP, Guard Clauses, Clean Code',
  ];
  stackRows.forEach((row, i) => ctx.fillText(row, 268, 442 + i * 28));

  // Key Projects
  ctx.fillStyle = '#07214d';
  ctx.font = '700 20px "DM Sans", sans-serif';
  ctx.fillText('Key Projects', 268, 632);
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(268, 642, 344, 2);

  ctx.fillStyle = '#111827';
  ctx.font = '700 14.5px "DM Sans", sans-serif';
  ctx.fillText('Tic-Tac-Toe with Smart Engine | Java', 268, 676);
  ctx.fillStyle = '#4b5563';
  ctx.font = '400 13px "DM Sans", sans-serif';
  ctx.fillText('Strategic OOP engine, guard clauses & helpers.', 268, 698);

  ctx.fillStyle = '#111827';
  ctx.font = '700 14.5px "DM Sans", sans-serif';
  ctx.fillText('2048 Game Clone | Java', 268, 746);
  ctx.fillStyle = '#4b5563';
  ctx.font = '400 13px "DM Sans", sans-serif';
  ctx.fillText('Matrix algorithms, 2D arrays & OOP logic.', 268, 768);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createPhoneScreenTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#17202b');
  grad.addColorStop(1, '#0e1318');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = '#f4efe8';
  ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CONTACT', 128, 120);

  ctx.fillStyle = '#d9822b';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText('Michael Balyan', 128, 160);

  ctx.fillStyle = '#d0d7de';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('+374 99011989', 128, 224);

  ctx.font = '400 13px "DM Sans", sans-serif';
  ctx.fillText('balyan.michael', 128, 272);
  ctx.fillText('@gmail.com', 128, 292);

  ctx.fillStyle = 'rgba(217,130,43,0.9)';
  ctx.fillRect(36, 360, 184, 48);
  ctx.fillStyle = '#111111';
  ctx.font = '700 15px "DM Sans", sans-serif';
  ctx.fillText('TAP TO CONNECT', 128, 390);

  ctx.textAlign = 'left';
  return finalizeColorTexture(canvas, anisotropy);
}

export function createGamePosterTexture(
  anisotropy: number,
  variant: 'airslash' | '2048',
): THREE.CanvasTexture {
  const w = 512;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'airslash') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1e1614');
    grad.addColorStop(0.55, '#3b1f18');
    grad.addColorStop(1, '#151212');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Dynamic diagonal slash lines
    ctx.strokeStyle = '#f28b3b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(40, 440);
    ctx.lineTo(472, 160);
    ctx.stroke();

    ctx.strokeStyle = '#f7c588';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(76, 480);
    ctx.lineTo(464, 212);
    ctx.stroke();

    ctx.fillStyle = 'rgba(242,139,59,0.22)';
    ctx.beginPath();
    ctx.arc(256, 300, 112, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f4efe8';
    ctx.font = '700 72px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AIRSLASH', w / 2, 540);
    ctx.fillStyle = '#e5a468';
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText('AI-BUILT ARCADE GAME', w / 2, 588);
    ctx.fillStyle = '#b9a799';
    ctx.font = '400 18px "JetBrains Mono", monospace';
    ctx.fillText('airslash-game.netlify.app', w / 2, 628);
  } else {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#112226');
    grad.addColorStop(1, '#182b33');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Crisp 4x4 geometric 2048 tile art
    const tileColors = [
      '#243b44', '#315460', '#406e78', '#56a3a6',
      '#2e4d57', '#d9822b', '#e5a458', '#3c626d',
      '#406e78', '#f0c078', '#d9822b', '#243b44',
      '#20343c', '#2e4d57', '#56a3a6', '#f4efe8',
    ];
    const tileNums = ['', '4', '8', '16', '32', '64', '128', '', '256', '512', '1024', '', '2', '8', '64', '2048'];
    const pad = 74;
    const gap = 12;
    const cell = (w - pad * 2 - gap * 3) / 4;
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const idx = r * 4 + c;
        const x = pad + c * (cell + gap);
        const y = 104 + r * (cell + gap);
        ctx.fillStyle = tileColors[idx];
        ctx.fillRect(x, y, cell, cell);
        if (tileNums[idx]) {
          ctx.fillStyle = idx === 15 ? '#122026' : '#f4efe8';
          ctx.font = `700 ${tileNums[idx].length > 3 ? 22 : 26}px "Bricolage Grotesque", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(tileNums[idx], x + cell / 2, y + cell / 2 + 9);
        }
      }
    }

    ctx.fillStyle = '#f4efe8';
    ctx.font = '700 62px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2048 FLOW', w / 2, 548);
    ctx.fillStyle = '#7ec4c6';
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText('AI-BUILT PUZZLE GAME', w / 2, 592);
    ctx.fillStyle = '#9bb6ba';
    ctx.font = '400 18px "JetBrains Mono", monospace';
    ctx.fillText('2048-flow-game.netlify.app', w / 2, 628);
  }

  ctx.textAlign = 'left';
  return finalizeColorTexture(canvas, anisotropy);
}

export function createClockDialTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const r = size / 2;

  ctx.fillStyle = '#f1ece4';
  ctx.beginPath();
  ctx.arc(r, r, r, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 60; i += 1) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const outer = r * 0.9;
    const inner = isHour ? r * 0.76 : r * 0.84;
    ctx.strokeStyle = isHour ? '#1f1c18' : '#7b7268';
    ctx.lineWidth = isHour ? 7 : 2.5;
    ctx.beginPath();
    ctx.moveTo(r + Math.cos(angle) * inner, r + Math.sin(angle) * inner);
    ctx.lineTo(r + Math.cos(angle) * outer, r + Math.sin(angle) * outer);
    ctx.stroke();
  }

  ctx.fillStyle = '#1f1c18';
  ctx.font = '600 22px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('YEREVAN', r, r * 0.56);
  ctx.fillStyle = '#8b7e70';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('UTC+4', r, r * 1.48);
  ctx.textAlign = 'left';

  return finalizeColorTexture(c, anisotropy);
}

export function createBookSpineTexture(
  anisotropy: number,
  label: string,
  bgHex: string,
  inkHex = '#f4efe8',
): THREE.CanvasTexture {
  const w = 128;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 34, w, 6);
  ctx.fillRect(0, h - 42, w, 6);

  ctx.save();
  ctx.translate(w / 2 + 9, h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = inkHex;
  ctx.font = '700 32px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, 0);
  ctx.restore();

  return finalizeColorTexture(c, anisotropy);
}

export function createWindowSkyTexture(anisotropy: number): LiveWindowSky {
  const w = 768;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const tex = finalizeColorTexture(canvas, anisotropy);

  const setMode = (mode: LightingMode) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (mode === 'night') {
      grad.addColorStop(0, '#091224');
      grad.addColorStop(0.58, '#172947');
      grad.addColorStop(1, '#263852');
    } else if (mode === 'evening') {
      grad.addColorStop(0, '#2a2442');
      grad.addColorStop(0.45, '#7e4850');
      grad.addColorStop(0.82, '#d6824c');
      grad.addColorStop(1, '#f0b878');
    } else {
      grad.addColorStop(0, '#5a94c7');
      grad.addColorStop(0.65, '#9ec9e6');
      grad.addColorStop(1, '#dcebf5');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Stars or sun/moon
    if (mode === 'night') {
      for (let i = 0; i < 65; i += 1) {
        const sx = (i * 119 + 41) % w;
        const sy = (i * 83 + 19) % Math.floor(h * 0.56);
        const r = i % 5 === 0 ? 2 : 1.1;
        ctx.fillStyle = `rgba(244,240,230,${0.45 + (i % 4) * 0.14})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f2ead8';
      ctx.beginPath();
      ctx.arc(580, 118, 30, 0, Math.PI * 2);
      ctx.fill();
    } else if (mode === 'evening') {
      ctx.fillStyle = 'rgba(255,214,150,0.88)';
      ctx.beginPath();
      ctx.arc(530, 290, 46, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,247,214,0.92)';
      ctx.beginPath();
      ctx.arc(570, 108, 42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant Mount Ararat silhouette (authentic Yerevan skyline touch!)
    ctx.fillStyle =
      mode === 'night'
        ? '#141f31'
        : mode === 'evening'
          ? '#3b2c3b'
          : '#7d9db8';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, 380);
    ctx.lineTo(130, 326);
    ctx.lineTo(250, 232); // Greater Ararat peak
    ctx.lineTo(350, 308);
    ctx.lineTo(445, 272); // Lesser Ararat peak
    ctx.lineTo(560, 360);
    ctx.lineTo(w, 344);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Snowcap highlight on Ararat peaks
    ctx.fillStyle =
      mode === 'night'
        ? 'rgba(202,216,238,0.22)'
        : mode === 'evening'
          ? 'rgba(252,202,162,0.34)'
          : 'rgba(248,252,255,0.68)';
    ctx.beginPath();
    ctx.moveTo(250, 232);
    ctx.lineTo(205, 276);
    ctx.lineTo(232, 268);
    ctx.lineTo(252, 282);
    ctx.lineTo(286, 262);
    ctx.closePath();
    ctx.fill();

    // Foreground Yerevan buildings with warm lights at night/evening
    const buildings = [
      [0, 392, 95, 120],
      [92, 364, 78, 148],
      [168, 405, 110, 107],
      [285, 378, 86, 134],
      [382, 412, 124, 100],
      [510, 370, 92, 142],
      [602, 395, 166, 117],
    ];
    ctx.fillStyle =
      mode === 'night'
        ? '#0a0f18'
        : mode === 'evening'
          ? '#1e1924'
          : '#5e6b78';
    buildings.forEach(([bx, by, bw, bh]) => {
      ctx.fillRect(bx, by, bw, bh);
      if (mode !== 'day') {
        for (let wy = by + 16; wy < h - 18; wy += 22) {
          for (let wx = bx + 12; wx < bx + bw - 14; wx += 20) {
            if ((wx * 7 + wy * 13) % 3 === 0) {
              ctx.fillStyle =
                mode === 'night'
                  ? 'rgba(245,196,120,0.72)'
                  : 'rgba(255,214,150,0.58)';
              ctx.fillRect(wx, wy, 8, 10);
            }
          }
        }
        ctx.fillStyle = mode === 'night' ? '#0a0f18' : '#1e1924';
      }
    });

    tex.needsUpdate = true;
  };

  setMode('night');
  return { texture: tex, setMode };
}

export function createNameplateTexture(anisotropy: number, line1: string, line2: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 112;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#251e16';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = '#f2e0ba';
  ctx.font = '700 34px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(line1, c.width / 2, 52);
  ctx.fillStyle = '#c8a874';
  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.fillText(line2, c.width / 2, 86);
  ctx.textAlign = 'left';
  return finalizeColorTexture(c, anisotropy);
}
