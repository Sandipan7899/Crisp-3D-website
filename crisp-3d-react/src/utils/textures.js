import * as THREE from 'three';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function buildChipCanvas(flavor, seed) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(seed);
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const pts = [];
  const steps = 64;
  const baseRx = 205;
  const baseRy = 186;
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const p3 = rand() * Math.PI * 2;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wobble =
      1 +
      0.055 * Math.sin(a * 3 + p1) +
      0.032 * Math.sin(a * 5 + p2) +
      0.018 * Math.sin(a * 9 + p3);
    pts.push([cx + Math.cos(a) * baseRx * wobble, cy + Math.sin(a) * baseRy * wobble]);
  }

  ctx.save();
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.clip();

  const grad = ctx.createRadialGradient(cx - 28, cy - 22, 18, cx, cy, 224);
  grad.addColorStop(0, flavor.chipTint.core);
  grad.addColorStop(0.58, flavor.chipTint.mid);
  grad.addColorStop(0.88, flavor.chipTint.edge);
  grad.addColorStop(1, '#5a3109');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Kettle blisters & starch pores
  for (let i = 0; i < 65; i++) {
    const bx = cx + (rand() - 0.5) * 380;
    const by = cy + (rand() - 0.5) * 340;
    const br = 6 + rand() * 20;
    const g = ctx.createRadialGradient(bx - br * 0.25, by - br * 0.25, 1, bx, by, br);
    if (rand() > 0.35) {
      g.addColorStop(0, 'rgba(255, 240, 190, 0.24)');
      g.addColorStop(1, 'rgba(130, 68, 12, 0)');
    } else {
      g.addColorStop(0, 'rgba(110, 48, 8, 0.22)');
      g.addColorStop(1, 'rgba(110, 48, 8, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle ridge-cut shading for Magic Masala
  if (flavor.id === 'masala') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22);
    for (let y = -220; y <= 220; y += 22) {
      const rg = ctx.createLinearGradient(0, y - 9, 0, y + 9);
      rg.addColorStop(0, 'rgba(70, 20, 4, 0.16)');
      rg.addColorStop(0.5, 'rgba(255, 224, 150, 0.18)');
      rg.addColorStop(1, 'rgba(70, 20, 4, 0.16)');
      ctx.fillStyle = rg;
      ctx.fillRect(-240, y - 9, 480, 18);
    }
    ctx.restore();
  }

  // Seasoning dusting
  for (let i = 0; i < 40; i++) {
    const dx = cx + (rand() - 0.5) * 350;
    const dy = cy + (rand() - 0.5) * 310;
    const dr = 14 + rand() * 34;
    const dg = ctx.createRadialGradient(dx, dy, 1, dx, dy, dr);
    const dustColor =
      flavor.id === 'masala'
        ? `rgba(210,55,15,${flavor.chipTint.dustAlpha})`
        : flavor.id === 'onion'
          ? `rgba(245,250,235,${flavor.chipTint.dustAlpha})`
          : `rgba(255,250,220,${flavor.chipTint.dustAlpha})`;
    dg.addColorStop(0, dustColor);
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Spice specks, flaky sea salt, or spring onion chives
  const speckCount = flavor.id === 'salted' ? 140 : 210;
  for (let i = 0; i < speckCount; i++) {
    const sx = cx + (rand() - 0.5) * 365;
    const sy = cy + (rand() - 0.5) * 325;
    const pick = rand();
    ctx.fillStyle =
      pick < 0.45
        ? flavor.chipTint.speckA
        : pick < 0.78
          ? flavor.chipTint.speckB
          : flavor.chipTint.speckC;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rand() * Math.PI);
    if (flavor.id === 'onion' && pick < 0.65) {
      ctx.globalAlpha = 0.85;
      ctx.fillRect(-4, -1.6, 5 + rand() * 6, 2.2 + rand() * 1.4);
    } else if (flavor.id === 'salted' && pick < 0.55) {
      ctx.globalAlpha = 0.88;
      ctx.fillRect(-2.2, -2.2, 3.2 + rand() * 3.2, 3.2 + rand() * 3.2);
    } else {
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.8 + rand() * 3.5, 1.2 + rand() * 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(72, 34, 6, 0.52)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
  return canvas;
}

function buildChipBumpCanvas() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(7741);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 220; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 16;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
    const bright = rand() > 0.45 ? 210 : 50;
    g.addColorStop(0, `rgba(${bright},${bright},${bright},0.32)`);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

function buildFoilBumpCanvas() {
  const w = 512;
  const h = 700;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(9902);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 42; i++) {
    const y = rand() * h;
    const isEdge = y < 120 || y > h - 120;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(220,220,220,0.22)' : 'rgba(38,38,38,0.22)';
    ctx.lineWidth = isEdge ? 2 + rand() * 4 : 4 + rand() * 12;
    ctx.beginPath();
    ctx.moveTo(rand() * w * 0.25, y);
    ctx.bezierCurveTo(
      w * 0.35,
      y + (rand() - 0.5) * 34,
      w * 0.65,
      y + (rand() - 0.5) * 34,
      w - rand() * w * 0.25,
      y + (rand() - 0.5) * 20
    );
    ctx.stroke();
  }

  const sealH = 56;
  for (let x = 0; x < w; x += 6) {
    ctx.fillStyle = (x / 6) % 2 === 0 ? '#c8c8c8' : '#3a3a3a';
    ctx.fillRect(x, 0, 3, sealH);
    ctx.fillRect(x, h - sealH, 3, sealH);
  }
  return canvas;
}

function drawFoilSealBands(ctx, w, h, packTop, packBottom) {
  const sealH = 104;
  const topGrad = ctx.createLinearGradient(0, 0, 0, sealH);
  topGrad.addColorStop(0, packBottom);
  topGrad.addColorStop(0.85, packTop);
  topGrad.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, sealH);

  const botGrad = ctx.createLinearGradient(0, h - sealH, 0, h);
  botGrad.addColorStop(0, 'rgba(0,0,0,0.34)');
  botGrad.addColorStop(0.15, packBottom);
  botGrad.addColorStop(1, '#070709');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h - sealH, w, sealH);

  for (let x = 0; x < w; x += 12) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x, 0, 3, sealH - 6);
    ctx.fillRect(x, h - sealH + 6, 3, sealH - 6);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x + 4, 0, 3, sealH - 6);
    ctx.fillRect(x + 4, h - sealH + 6, 3, sealH - 6);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, sealH - 4, w, 3);
  ctx.fillRect(0, h - sealH + 2, w, 3);
}

function drawVegMark(ctx, x, y, size) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = Math.max(2, size * 0.08);
  ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFrontBag(canvas, flavor, chipCanvas, seed) {
  const w = 1024;
  const h = 1400;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(seed);

  const bg = ctx.createLinearGradient(0, 0, w * 0.85, h);
  bg.addColorStop(0, flavor.packTop);
  bg.addColorStop(0.55, flavor.packTop);
  bg.addColorStop(1, flavor.packBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.62, 40, w * 0.5, h * 0.62, 560);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
  glow.addColorStop(0.45, 'rgba(255, 255, 255, 0.06)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0.24)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Sunburst rays
  ctx.save();
  ctx.translate(w / 2, h * 0.64);
  ctx.fillStyle = 'rgba(255,255,255,0.055)';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 680, (i / 16) * Math.PI * 2, (i / 16) * Math.PI * 2 + 0.16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Diagonal sheen highlight
  const sheen = ctx.createLinearGradient(0, 0, w, h * 0.72);
  sheen.addColorStop(0.32, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.46, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(0.52, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(0.65, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = flavor.packAccent;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.56, 420, 480, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // KETTLE COOKED badge
  const badgeW = 350;
  const badgeH = 56;
  roundRectPath(ctx, (w - badgeW) / 2, 162, badgeW, badgeH, 28);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.fill();
  ctx.strokeStyle = flavor.packAccent;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KETTLE COOKED', w / 2, 191);

  // Wordmark crisp.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.34)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  ctx.font = '400 186px "Anton", Impact, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const brandText = 'crisp';
  const bw = ctx.measureText(brandText).width;
  const startX = w / 2 - 20;
  ctx.fillText(brandText, startX, 396);
  ctx.fillStyle = flavor.packAccent;
  ctx.fillText('.', startX + bw / 2 + 20, 396);
  ctx.restore();

  // Flavor banner
  roundRectPath(ctx, 118, 444, w - 236, 206, 28);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = flavor.packAccent;
  ctx.font = '400 72px "Anton", Impact, sans-serif';
  ctx.fillText(flavor.line1, w / 2, 508);

  ctx.fillStyle = '#ffffff';
  ctx.font = '400 108px "Anton", Impact, sans-serif';
  ctx.fillText(flavor.line2, w / 2, 594);

  // Fanned chip illustrations reusing cached chipCanvas
  const chipPlacements = [
    { x: 256, y: 868, s: 0.62, r: -0.45 },
    { x: 766, y: 874, s: 0.62, r: 0.42 },
    { x: 356, y: 970, s: 0.72, r: -0.22 },
    { x: 678, y: 966, s: 0.72, r: 0.24 },
    { x: 512, y: 896, s: 0.88, r: -0.05 },
  ];
  chipPlacements.forEach((p) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 18;
    const dw = chipCanvas.width * p.s;
    const dh = chipCanvas.height * p.s;
    ctx.drawImage(chipCanvas, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  });

  // Floating salt/spice speckles
  for (let i = 0; i < 42; i++) {
    const sx = 140 + rand() * (w - 280);
    const sy = 710 + rand() * 390;
    const sr = 2.5 + rand() * 5.5;
    ctx.fillStyle = i % 2 === 0 ? flavor.chipTint.speckA : flavor.packAccent;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Bottom bar
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  roundRectPath(ctx, 88, 1138, w - 176, 108, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawVegMark(ctx, 118, 1170, 44);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillText(`ORIGIN: ${flavor.origin.toUpperCase()}`, 182, 1177);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '500 19px "DM Sans", sans-serif';
  ctx.fillText('ZERO TRANS FAT · NO PRESERVATIVES', 182, 1208);

  roundRectPath(ctx, w - 310, 1158, 198, 68, 14);
  ctx.fillStyle = flavor.packAccent;
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#12100d';
  ctx.font = '700 28px "DM Sans", sans-serif';
  ctx.fillText(`NET WT. ${flavor.weight}`, w - 211, 1193);

  drawFoilSealBands(ctx, w, h, flavor.packTop, flavor.packBottom);

  const edgeL = ctx.createLinearGradient(0, 0, 120, 0);
  edgeL.addColorStop(0, 'rgba(0,0,0,0.28)');
  edgeL.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = edgeL;
  ctx.fillRect(0, 0, 120, h);

  const edgeR = ctx.createLinearGradient(w - 120, 0, w, 0);
  edgeR.addColorStop(0, 'rgba(0,0,0,0)');
  edgeR.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = edgeR;
  ctx.fillRect(w - 120, 0, 120, h);
}

function drawBackBag(canvas, flavor) {
  const w = 1024;
  const h = 1400;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, flavor.packTop);
  bg.addColorStop(0.55, flavor.packBottom);
  bg.addColorStop(1, '#08090c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '400 72px "Anton", Impact, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('crisp', 78, 178);
  ctx.fillStyle = flavor.packAccent;
  ctx.fillText('.', 226, 178);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff';
  ctx.font = '700 28px "DM Sans", sans-serif';
  ctx.fillText(flavor.name.toUpperCase(), w - 78, 166);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillText(`NET WT. ${flavor.weight}  ·  MRP ₹${flavor.price}`, w - 78, 200);

  // Nutrition Facts card
  const nx = 76;
  const ny = 248;
  const nw = w - 152;
  const nh = 516;
  roundRectPath(ctx, nx, ny, nw, nh, 24);
  ctx.fillStyle = '#faf8f3';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#141210';
  ctx.textAlign = 'left';
  ctx.font = '400 48px "Anton", Impact, sans-serif';
  ctx.fillText('NUTRITION FACTS', nx + 34, ny + 56);

  ctx.textAlign = 'right';
  ctx.font = '600 22px "DM Sans", sans-serif';
  ctx.fillStyle = '#57534e';
  ctx.fillText('2 Servings / Pack (26 g each)', nx + nw - 34, ny + 56);

  ctx.fillStyle = '#141210';
  ctx.fillRect(nx + 34, ny + 90, nw - 68, 8);

  ctx.font = '700 21px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NUTRIENT', nx + 34, ny + 124);
  ctx.textAlign = 'right';
  ctx.fillText('PER 100 g', nx + nw - 220, ny + 124);
  ctx.fillText('PER SERVE', nx + nw - 34, ny + 124);

  ctx.fillStyle = '#141210';
  ctx.fillRect(nx + 34, ny + 144, nw - 68, 3);

  flavor.nutrition.forEach((row, i) => {
    const ry = ny + 178 + i * 41;
    if (i % 2 === 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.04)';
      ctx.fillRect(nx + 34, ry - 20, nw - 68, 40);
    }
    const isBold = i === 0 || i === 1 || i === 2 || i === 4 || i === 7;
    ctx.fillStyle = '#1c1917';
    ctx.font = `${isBold ? 700 : 500} ${isBold ? 22 : 20}px "DM Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(row[0], nx + 34, ry);
    ctx.textAlign = 'right';
    ctx.fillText(row[1], nx + nw - 220, ry);
    ctx.fillStyle = '#44403c';
    ctx.fillText(row[2], nx + nw - 34, ry);

    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(nx + 34, ry + 19, nw - 68, 1.5);
  });

  // Ingredients box
  const ix = 76;
  const iy = 796;
  const iw = w - 152;
  const ih = 204;
  roundRectPath(ctx, ix, iy, iw, ih, 22);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = flavor.packAccent;
  ctx.textAlign = 'left';
  ctx.font = '700 23px "DM Sans", sans-serif';
  ctx.fillText('INGREDIENTS', ix + 30, iy + 40);
  drawVegMark(ctx, ix + iw - 68, iy + 22, 36);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '500 22px "DM Sans", sans-serif';
  const words = flavor.ingredients.split(' ');
  let line = '';
  let ly = iy + 84;
  const maxW = iw - 60;
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW) {
      ctx.fillText(line, ix + 30, ly);
      line = word;
      ly += 32;
    } else {
      line = test;
    }
  });
  if (line) ctx.fillText(line, ix + 30, ly);

  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '500 18px "DM Sans", sans-serif';
  ctx.fillText(
    `Origin: ${flavor.origin}  ·  Store in a cool, dry place away from direct sunlight.`,
    ix + 30,
    iy + ih - 24
  );

  // Barcode card
  const bx = 76;
  const by = 1034;
  const bw = 372;
  const bh = 212;
  roundRectPath(ctx, bx, by, bw, bh, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  const barRand = seededRandom(flavor.origin.charCodeAt(0) * 199);
  let curX = bx + 30;
  const endX = bx + bw - 30;
  ctx.fillStyle = '#111111';
  while (curX < endX) {
    const barW = barRand() > 0.65 ? 7 : barRand() > 0.3 ? 4 : 2.5;
    const isGap = curX > bx + 178 && curX < bx + 186;
    if (!isGap) {
      const tall =
        curX < bx + 48 || curX > endX - 18 || (curX > bx + 170 && curX < bx + 194);
      ctx.fillRect(curX, by + 28, barW, tall ? 132 : 114);
    }
    curX += barW + (barRand() > 0.55 ? 6 : 3.5);
  }
  ctx.fillStyle = '#141210';
  ctx.textAlign = 'center';
  ctx.font = '700 21px "DM Sans", sans-serif';
  ctx.fillText(flavor.barcode, bx + bw / 2, by + 182);

  // Freshness batch stamp
  const sx = bx + bw + 24;
  const sw = w - 76 - sx;
  roundRectPath(ctx, sx, by, sw, bh, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fill();
  ctx.strokeStyle = flavor.packAccent;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = flavor.packAccent;
  ctx.font = '700 20px "DM Sans", sans-serif';
  ctx.fillText('FRESHNESS STAMP', sx + 28, by + 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px "DM Sans", sans-serif';
  ctx.fillText('PACKED 30.12.26 · LOT 0412', sx + 28, by + 98, sw - 56);

  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.fillText('Best before 6 months from packing', sx + 28, by + 142, sw - 56);
  ctx.fillText('crisp. Foods Pvt. Ltd. · India', sx + 28, by + 174, sw - 56);

  // Subtle center seam shadow
  const seam = ctx.createLinearGradient(w / 2 - 20, 0, w / 2 + 20, 0);
  seam.addColorStop(0, 'rgba(0,0,0,0)');
  seam.addColorStop(0.5, 'rgba(0,0,0,0.12)');
  seam.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = seam;
  ctx.fillRect(w / 2 - 20, 0, 40, h);

  drawFoilSealBands(ctx, w, h, flavor.packTop, flavor.packBottom);
}

/* ---------------------------------------------------------
   MODULE-LEVEL TEXTURE CACHE (generated once per flavour)
--------------------------------------------------------- */
const textureCache = new Map();
let sharedBumpCache = null;
let fontsRefreshStarted = false;

function buildBittenChipCanvas(sourceChipCanvas) {
  const size = sourceChipCanvas.width;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.drawImage(sourceChipCanvas, 0, 0);

  // Punch a realistic scalloped tooth-bite arc out of the upper side of the chip
  const bites = [
    { x: size * 0.66, y: size * 0.28, r: size * 0.165 },
    { x: size * 0.54, y: size * 0.22, r: size * 0.125 },
    { x: size * 0.74, y: size * 0.41, r: size * 0.12 },
  ];

  // Crisp creamy-gold snapped potato edge right behind the cutout
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = '#f8e6ab';
  bites.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r + 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  bites.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  return canvas;
}

export function getSharedBumpTextures() {
  if (sharedBumpCache) return sharedBumpCache;

  const foilBumpTex = new THREE.CanvasTexture(buildFoilBumpCanvas());
  foilBumpTex.wrapS = THREE.ClampToEdgeWrapping;
  foilBumpTex.wrapT = THREE.ClampToEdgeWrapping;

  const chipBumpTex = new THREE.CanvasTexture(buildChipBumpCanvas());
  chipBumpTex.wrapS = THREE.RepeatWrapping;
  chipBumpTex.wrapT = THREE.RepeatWrapping;

  sharedBumpCache = { foilBumpTex, chipBumpTex };
  return sharedBumpCache;
}

export function getFlavorTextures(flavor, maxAnisotropy = 8) {
  if (textureCache.has(flavor.id)) {
    return textureCache.get(flavor.id);
  }

  const seedOffset = flavor.index;
  const chipCanvas = buildChipCanvas(flavor, 3101 + seedOffset * 977);
  const chipTex = new THREE.CanvasTexture(chipCanvas);
  chipTex.colorSpace = THREE.SRGBColorSpace;
  chipTex.anisotropy = Math.min(4, maxAnisotropy);

  const bittenChipCanvas = buildBittenChipCanvas(chipCanvas);
  const bittenChipTex = new THREE.CanvasTexture(bittenChipCanvas);
  bittenChipTex.colorSpace = THREE.SRGBColorSpace;
  bittenChipTex.anisotropy = Math.min(4, maxAnisotropy);

  const frontCanvas = document.createElement('canvas');
  drawFrontBag(frontCanvas, flavor, chipCanvas, 5100 + seedOffset * 613);
  const frontTex = new THREE.CanvasTexture(frontCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = maxAnisotropy;

  const backCanvas = document.createElement('canvas');
  drawBackBag(backCanvas, flavor);
  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = maxAnisotropy;

  const entry = {
    flavor,
    chipCanvas,
    chipTex,
    bittenChipTex,
    frontCanvas,
    frontTex,
    backCanvas,
    backTex,
  };
  textureCache.set(flavor.id, entry);
  return entry;
}

export function ensureFontsRefreshTextures() {
  if (fontsRefreshStarted || typeof document === 'undefined' || !document.fonts) return;
  fontsRefreshStarted = true;

  Promise.race([
    Promise.all([
      document.fonts.load('400 120px Anton'),
      document.fonts.load('700 40px "DM Sans"'),
      document.fonts.load('500 32px "DM Sans"'),
    ]),
    new Promise((resolve) => setTimeout(resolve, 3500)),
  ]).then(() => {
    textureCache.forEach((entry) => {
      const seed = 5100 + entry.flavor.index * 613;
      drawFrontBag(entry.frontCanvas, entry.flavor, entry.chipCanvas, seed);
      drawBackBag(entry.backCanvas, entry.flavor);
      entry.frontTex.needsUpdate = true;
      entry.backTex.needsUpdate = true;
    });
  });
}
