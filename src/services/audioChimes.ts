function playTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  peakGain: number
) {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.05);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

/**
 * Gentle, low-volume chime (D major pentatonic) played locally via Web Audio API.
 */
export function playCompletionChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    playTone(ctx, 587.33, 0.0, 0.9, 0.045); // D5
    playTone(ctx, 739.99, 0.16, 1.0, 0.04); // F#5
    playTone(ctx, 880.0, 0.32, 1.3, 0.035); // A5
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1800);
  } catch {
    // Ignore audio restrictions in headless/muted environments
  }
}

export function playBreakEndChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    playTone(ctx, 523.25, 0.0, 0.8, 0.04); // C5
    playTone(ctx, 659.25, 0.16, 1.05, 0.035); // E5
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Ignore
  }
}
