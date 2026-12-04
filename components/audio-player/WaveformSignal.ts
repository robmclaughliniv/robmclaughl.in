export class WaveformSignal {
  static isSilent(samples: Uint8Array): boolean {
    for (let i = 0; i < samples.length; i++) {
      if (samples[i] > 0) return false;
    }
    return true;
  }

  static silentLevel(barIndex: number, barCount: number, timeMs: number): number {
    const timeSec = timeMs / 1000;
    const mid = (barCount - 1) / 2;
    const centerWeight = 1 - Math.abs(barIndex - mid) / Math.max(mid, 1);
    const wave = 0.5 + 0.5 * Math.sin(timeSec * 2.4 + barIndex * 0.55);
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 1.3 + barIndex);
    return Math.min(1, (0.25 + 0.75 * wave * pulse) * (0.45 + 0.55 * centerWeight));
  }
}
