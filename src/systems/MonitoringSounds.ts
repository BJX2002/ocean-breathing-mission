/** Quiet procedural feedback, created only after a user gesture. No downloaded assets. */
export class MonitoringSounds {
  private context: AudioContext | null = null;
  private lastPlayed = -Infinity;
  muted = false;

  play(kind: 'place' | 'success' | 'blocked' | 'notice'): void {
    if (this.muted || typeof window === 'undefined') return;
    const now = performance.now();
    if (now - this.lastPlayed < 140) return;
    this.lastPlayed = now;
    const Constructor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Constructor) return;
    try {
      this.context ??= new Constructor();
      const context = this.context;
      void context.resume().catch(() => undefined);
      const notes =
        kind === 'blocked'
          ? [220, 180]
          : kind === 'place'
            ? [420, 560]
            : kind === 'success'
              ? [660, 880]
              : [520, 660, 520];
      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + index * 0.085;
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.035, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.14);
        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
      });
    } catch {
      /* Audio is optional; blocked audio must not interrupt the activity. */
    }
  }

  dispose(): void {
    if (this.context) void this.context.close().catch(() => undefined);
    this.context = null;
  }
}
