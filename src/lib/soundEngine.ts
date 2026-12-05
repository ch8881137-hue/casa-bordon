'use client';

// Pure Web Audio API instrument synthesizer & analyser for Casa Bordón
// Zero external audio files required — works offline, on mobile, and on Render!

let sharedCtx: AudioContext | null = null;
let sharedAnalyser: AnalyserNode | null = null;
let reverbNode: ConvolverNode | null = null;

export function peekAudioAnalyser(): AnalyserNode | null {
  return sharedAnalyser;
}

export function getAudioGraph(): {
  ctx: AudioContext;
  analyser: AnalyserNode;
  reverb: ConvolverNode;
} | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
    sharedAnalyser = sharedCtx.createAnalyser();
    sharedAnalyser.fftSize = 256;
    sharedAnalyser.smoothingTimeConstant = 0.82;
    sharedAnalyser.connect(sharedCtx.destination);

    // Create warm studio room impulse response (1.6s decay)
    const length = Math.floor(sharedCtx.sampleRate * 1.6);
    const impulse = sharedCtx.createBuffer(2, length, sharedCtx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.4);
      }
    }
    reverbNode = sharedCtx.createConvolver();
    reverbNode.buffer = impulse;
    const wetGain = sharedCtx.createGain();
    wetGain.gain.value = 0.32;
    reverbNode.connect(wetGain);
    wetGain.connect(sharedAnalyser);
  }

  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }

  return {
    ctx: sharedCtx,
    analyser: sharedAnalyser!,
    reverb: reverbNode!,
  };
}

export function playStudioNote(
  freq: number,
  options?: {
    timbre?: 'acoustic' | 'piano' | 'violin' | 'electric' | 'studio';
    useReverb?: boolean;
    duration?: number;
    delaySec?: number;
  }
) {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, analyser, reverb } = graph;

  const timbre = options?.timbre || 'acoustic';
  const useReverb = options?.useReverb ?? true;
  const duration = options?.duration ?? 1.35;
  const start = ctx.currentTime + (options?.delaySec ?? 0);

  const master = ctx.createGain();
  master.connect(analyser);
  if (useReverb) {
    master.connect(reverb);
  }

  if (timbre === 'violin') {
    // Bowed warm saw + vibrato + lowpass body filter
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq * 0.5, start);

    lfo.frequency.setValueAtTime(5.4, start);
    lfoGain.gain.setValueAtTime(3.2, start);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3.6, start);
    filter.Q.setValueAtTime(1.8, start);

    master.gain.setValueAtTime(0.001, start);
    master.gain.linearRampToValueAtTime(0.16, start + 0.18);
    master.gain.exponentialRampToValueAtTime(0.001, start + duration + 0.4);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(master);

    osc.start(start);
    sub.start(start);
    lfo.start(start);
    osc.stop(start + duration + 0.45);
    sub.stop(start + duration + 0.45);
    lfo.stop(start + duration + 0.45);
    return;
  }

  if (timbre === 'electric') {
    // Tube-warm electric guitar voice with soft wave-shaper saturation
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(freq * 1.003, start);

    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 2.6);
    }
    shaper.curve = curve;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, start);
    filter.frequency.exponentialRampToValueAtTime(900, start + duration);

    master.gain.setValueAtTime(0.001, start);
    master.gain.linearRampToValueAtTime(0.15, start + 0.015);
    master.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc1.connect(shaper);
    osc2.connect(shaper);
    shaper.connect(filter);
    filter.connect(master);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + duration + 0.05);
    osc2.stop(start + duration + 0.05);
    return;
  }

  if (timbre === 'piano') {
    // Multi-harmonic grand piano strike
    const ratios = [1, 2, 3, 4];
    const weights = [0.22, 0.09, 0.035, 0.015];
    master.gain.setValueAtTime(0.001, start);
    master.gain.linearRampToValueAtTime(0.85, start + 0.008);
    master.gain.exponentialRampToValueAtTime(0.001, start + duration + 0.35);

    ratios.forEach((r, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * r, start);
      g.gain.setValueAtTime(weights[idx], start);
      g.gain.exponentialRampToValueAtTime(0.0005, start + (duration / (idx * 0.6 + 1)));
      osc.connect(g);
      g.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.4);
    });
    return;
  }

  if (timbre === 'studio') {
    // Pure warm studio reference harmonic triad / console calibration chime
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 1.5, start);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.06, start);

    master.gain.setValueAtTime(0.001, start);
    master.gain.linearRampToValueAtTime(0.2, start + 0.03);
    master.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(master);
    overtone.connect(g2);
    g2.connect(master);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + duration + 0.05);
    overtone.stop(start + duration + 0.05);
    return;
  }

  // Default: 'acoustic' plucked warm nylon/bronze guitar string
  const osc = ctx.createOscillator();
  const body = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, start);
  body.type = 'sawtooth';
  body.frequency.setValueAtTime(freq * 2, start);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.07, start);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 5.5, start);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.6, start + duration);

  master.gain.setValueAtTime(0.001, start);
  master.gain.linearRampToValueAtTime(0.24, start + 0.012);
  master.gain.exponentialRampToValueAtTime(0.001, start + duration);

  osc.connect(filter);
  body.connect(bodyGain);
  bodyGain.connect(filter);
  filter.connect(master);

  osc.start(start);
  body.start(start);
  osc.stop(start + duration + 0.05);
  body.stop(start + duration + 0.05);
}

function playDrumHit(type: 'kick' | 'snare' | 'hat', delaySec: number) {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, analyser, reverb } = graph;
  const start = ctx.currentTime + delaySec;

  if (type === 'kick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, start);
    osc.frequency.exponentialRampToValueAtTime(42, start + 0.14);
    gain.gain.setValueAtTime(0.45, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
    osc.connect(gain);
    gain.connect(analyser);
    osc.start(start);
    osc.stop(start + 0.35);
    return;
  }

  // Noise buffer for snare / hi-hat
  const bufSize = Math.floor(ctx.sampleRate * (type === 'snare' ? 0.22 : 0.07));
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = type === 'snare' ? 'bandpass' : 'highpass';
  filter.frequency.setValueAtTime(type === 'snare' ? 1800 : 6500, start);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(type === 'snare' ? 0.28 : 0.12, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + (type === 'snare' ? 0.2 : 0.06));

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(analyser);
  if (type === 'snare') gain.connect(reverb);

  noise.start(start);
}

export function playProductPreview(slug: string, category: string): number {
  const lower = slug.toLowerCase();

  if (lower.includes('bateria')) {
    // Studio maple drum groove (1.6s)
    playDrumHit('kick', 0);
    playDrumHit('hat', 0);
    playDrumHit('hat', 0.2);
    playDrumHit('snare', 0.4);
    playDrumHit('hat', 0.6);
    playDrumHit('kick', 0.7);
    playDrumHit('kick', 0.85);
    playDrumHit('snare', 1.05);
    playDrumHit('hat', 1.25);
    return 1500;
  }

  if (lower.includes('violin')) {
    const notes = [293.66, 369.99, 440.0, 587.33]; // D major bowed arpeggio
    notes.forEach((f, idx) =>
      playStudioNote(f, { timbre: 'violin', delaySec: idx * 0.22, duration: 1.3 })
    );
    return 2100;
  }

  if (lower.includes('piano')) {
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33]; // Cmaj9 jazz studio voicing
    notes.forEach((f, idx) =>
      playStudioNote(f, { timbre: 'piano', delaySec: idx * 0.09, duration: 1.6 })
    );
    return 2000;
  }

  if (lower.includes('electrica')) {
    const notes = [164.81, 246.94, 329.63, 415.3, 493.88]; // E major warm electric strum
    notes.forEach((f, idx) =>
      playStudioNote(f, { timbre: 'electric', delaySec: idx * 0.07, duration: 1.4 })
    );
    return 1700;
  }

  if (category === 'estudio') {
    const notes = [220.0, 277.18, 329.63, 440.0]; // Warm studio preamp reference chord
    notes.forEach((f, idx) =>
      playStudioNote(f, { timbre: 'studio', delaySec: idx * 0.14, duration: 1.3 })
    );
    return 1700;
  }

  // Acoustic / classical guitar arpeggio (E minor 9 / warm Spanish voicing)
  const notes = [164.81, 246.94, 329.63, 369.99, 493.88, 659.25];
  notes.forEach((f, idx) =>
    playStudioNote(f, { timbre: 'acoustic', delaySec: idx * 0.11, duration: 1.5 })
  );
  return 2100;
}
