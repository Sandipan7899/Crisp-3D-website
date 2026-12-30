// Synthesized Web Audio potato-chip crunch SFX (zero external audio files)
let audioCtx = null;
let noiseBuffer = null;

function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (!noiseBuffer) {
    const length = Math.floor(audioCtx.sampleRate * 0.6);
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return audioCtx;
}

function triggerNoiseBurst(ctx, startOffset, duration, filterFreq, q, peakGain) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + startOffset);
  filter.Q.setValueAtTime(q, ctx.currentTime + startOffset);

  const gain = ctx.createGain();
  const t0 = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  src.start(t0, Math.random() * 0.35, duration + 0.02);
}

export function playCrunchSound(intensity = 1) {
  const ctx = ensureAudioContext();
  if (!ctx || !noiseBuffer) return;

  // Main sharp kettle-chip snap + multi-layered crackles
  const vol = 0.24 * intensity;
  triggerNoiseBurst(ctx, 0.0, 0.075, 3400, 1.4, vol);
  triggerNoiseBurst(ctx, 0.02, 0.065, 2200, 1.9, vol * 0.85);
  triggerNoiseBurst(ctx, 0.055, 0.085, 4200, 2.2, vol * 0.72);
  triggerNoiseBurst(ctx, 0.095, 0.07, 1750, 2.1, vol * 0.55);
  triggerNoiseBurst(ctx, 0.14, 0.05, 3100, 2.8, vol * 0.38);

  // Subtle low-mid crisp bite thump
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  const t0 = ctx.currentTime;
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(195, t0);
  osc.frequency.exponentialRampToValueAtTime(88, t0 + 0.065);
  oscGain.gain.setValueAtTime(0.08 * intensity, t0);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + 0.08);
}

export function playSoftChewSound() {
  const ctx = ensureAudioContext();
  if (!ctx || !noiseBuffer) return;
  triggerNoiseBurst(ctx, 0.0, 0.048, 2500 + Math.random() * 900, 2.2, 0.06);
  triggerNoiseBurst(ctx, 0.032, 0.042, 3600 + Math.random() * 800, 2.6, 0.04);
}
