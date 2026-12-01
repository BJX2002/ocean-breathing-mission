export type NarrationTapResult = 'armed' | 'skip';

/** Pure timing gate shared by mouse and touch narration skipping. */
export class TwoTapNarrationSkipGate {
  private armedUntil = Number.NEGATIVE_INFINITY;

  constructor(private readonly windowMs = 2000) {}

  tap(now: number): NarrationTapResult {
    if (now <= this.armedUntil) {
      this.reset();
      return 'skip';
    }
    this.armedUntil = now + this.windowMs;
    return 'armed';
  }

  reset(): void {
    this.armedUntil = Number.NEGATIVE_INFINITY;
  }
}
