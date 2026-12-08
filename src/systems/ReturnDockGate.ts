/** Require a short deliberate arrival; re-arm only after leaving the dock. */
export class ReturnDockGate {
  private elapsed = 0;
  private latched = false;

  update(ready: boolean, nearDock: boolean, delta: number): boolean {
    if (!nearDock) this.latched = false;
    if (!ready || !nearDock || this.latched) {
      this.elapsed = 0;
      return false;
    }
    this.elapsed += Math.max(0, Math.min(delta, 100));
    if (this.elapsed < 600) return false;
    this.latched = true;
    this.elapsed = 0;
    return true;
  }
}
