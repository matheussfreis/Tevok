export type SoundCue =
  | 'tap'
  | 'toggle'
  | 'step'
  | 'page_turn'
  | 'bookmark'
  | 'save'
  | 'draw'
  | 'prayer'
  | 'sparkle'
  | 'correct'
  | 'wrong'
  | 'idk'
  | 'lesson_complete'
  | 'achievement'
  | 'rank_up'
  | 'notification';

let sharedCtx: AudioContext | null = null;
let lastCueAt = 0;
let lastCueName: SoundCue | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    if (!sharedCtx) sharedCtx = new AudioCtx();
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  endFreq?: number
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (typeof endFreq === 'number' && endFreq > 0) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + Math.min(0.018, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.025);
}

/**
 * Plays soft, filtered breath/paper noise useful for subtle page turns and draws.
 */
function playSoftNoise(
  ctx: AudioContext,
  startOffset: number,
  duration: number,
  filterFreq = 1800,
  gainPeak = 0.022
): void {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + startOffset);
  filter.Q.setValueAtTime(1.1, ctx.currentTime + startOffset);

  const gain = ctx.createGain();
  const now = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.02);
}

/**
 * Plays subtle, pleasant synthesized audio feedback using the Web Audio API.
 * Requires zero external audio assets and degrades silently if blocked.
 */
export function playSoundCue(cue: SoundCue, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Prevent accidental harsh double-triggers within 45ms for the same cue
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (cue === lastCueName && nowMs - lastCueAt < 45) return;
  lastCueName = cue;
  lastCueAt = nowMs;

  try {
    switch (cue) {
      case 'tap':
        playTone(ctx, 520, 0, 0.045, 'sine', 0.026, 460);
        break;
      case 'toggle':
        playTone(ctx, 420, 0, 0.04, 'sine', 0.028, 620);
        break;
      case 'step':
        playTone(ctx, 440, 0, 0.075, 'triangle', 0.036);
        playTone(ctx, 587.33, 0.05, 0.09, 'sine', 0.032);
        break;
      case 'page_turn':
        playSoftNoise(ctx, 0, 0.085, 1950, 0.02);
        playTone(ctx, 360, 0.015, 0.055, 'sine', 0.016, 410);
        break;
      case 'bookmark':
        playTone(ctx, 659.25, 0, 0.09, 'sine', 0.042);
        playTone(ctx, 987.77, 0.06, 0.14, 'sine', 0.036);
        break;
      case 'save':
        playTone(ctx, 523.25, 0, 0.08, 'triangle', 0.042);
        playTone(ctx, 783.99, 0.055, 0.12, 'sine', 0.038);
        break;
      case 'draw':
        playSoftNoise(ctx, 0, 0.12, 2400, 0.016);
        playTone(ctx, 440, 0.02, 0.11, 'sine', 0.032);
        playTone(ctx, 554.37, 0.07, 0.13, 'sine', 0.034);
        playTone(ctx, 659.25, 0.12, 0.16, 'sine', 0.036);
        playTone(ctx, 880, 0.18, 0.24, 'sine', 0.03);
        break;
      case 'prayer':
        // Warm, serene bell-like chord for prayer completion
        playTone(ctx, 392.0, 0, 0.42, 'sine', 0.045);
        playTone(ctx, 587.33, 0.08, 0.48, 'sine', 0.035);
        playTone(ctx, 783.99, 0.16, 0.62, 'sine', 0.028);
        break;
      case 'sparkle':
        playTone(ctx, 783.99, 0, 0.08, 'sine', 0.03);
        playTone(ctx, 1046.5, 0.045, 0.1, 'sine', 0.032);
        playTone(ctx, 1318.5, 0.09, 0.18, 'sine', 0.026);
        break;
      case 'correct':
        playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.068);
        playTone(ctx, 659.25, 0.065, 0.14, 'triangle', 0.068);
        playTone(ctx, 783.99, 0.13, 0.24, 'sine', 0.06);
        break;
      case 'wrong':
        playTone(ctx, 260, 0, 0.12, 'sine', 0.055, 240);
        playTone(ctx, 210, 0.09, 0.18, 'sine', 0.048, 195);
        break;
      case 'idk':
        // Gentle, neutral encouraging tone — never punitive
        playTone(ctx, 392.0, 0, 0.11, 'sine', 0.042);
        playTone(ctx, 440.0, 0.075, 0.15, 'sine', 0.038);
        break;
      case 'lesson_complete':
        playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.065);
        playTone(ctx, 659.25, 0.085, 0.14, 'triangle', 0.065);
        playTone(ctx, 783.99, 0.17, 0.16, 'triangle', 0.07);
        playTone(ctx, 1046.5, 0.26, 0.36, 'sine', 0.075);
        break;
      case 'achievement':
        playTone(ctx, 587.33, 0, 0.12, 'triangle', 0.062);
        playTone(ctx, 739.99, 0.075, 0.14, 'triangle', 0.065);
        playTone(ctx, 880.0, 0.15, 0.3, 'sine', 0.07);
        playTone(ctx, 1174.66, 0.24, 0.38, 'sine', 0.045);
        break;
      case 'rank_up':
        playTone(ctx, 440.0, 0, 0.12, 'triangle', 0.065);
        playTone(ctx, 554.37, 0.08, 0.12, 'triangle', 0.065);
        playTone(ctx, 659.25, 0.16, 0.14, 'triangle', 0.07);
        playTone(ctx, 880.0, 0.25, 0.36, 'sine', 0.078);
        playTone(ctx, 1108.73, 0.34, 0.45, 'sine', 0.05);
        break;
      case 'notification':
        playTone(ctx, 587.33, 0, 0.16, 'sine', 0.042);
        playTone(ctx, 880.0, 0.1, 0.25, 'sine', 0.036);
        break;
    }
  } catch {
    // Ignore audio context errors silently
  }
}

export const ALL_SOUND_CUES: SoundCue[] = [
  'tap',
  'toggle',
  'step',
  'page_turn',
  'bookmark',
  'save',
  'draw',
  'prayer',
  'sparkle',
  'correct',
  'wrong',
  'idk',
  'lesson_complete',
  'achievement',
  'rank_up',
  'notification',
];
