/** Choices are per run. Missing coverage is unknown, never evidence of safe water. */
export class MonitoringInteraction {
  readonly points = new Set<number>();
  placing = false;
  running = false;
  finished = false;
  inspected = false;

  select(index: number): boolean {
    if (
      this.running ||
      this.finished ||
      !Number.isInteger(index) ||
      index < 0 ||
      index > 2 ||
      this.points.has(index)
    )
      return false;
    this.points.add(index);
    return true;
  }

  beginPlacement(index: number): boolean {
    if (this.placing || !this.select(index)) return false;
    this.placing = true;
    return true;
  }

  finishPlacement(): boolean {
    this.placing = false;
    return this.points.size === 3;
  }

  start(): boolean {
    if (this.placing || this.running || this.finished || this.points.size === 0) return false;
    this.running = true;
    return true;
  }

  finish(): void {
    this.running = false;
    this.finished = true;
  }

  inspect(): boolean {
    if (!this.finished || this.inspected) return false;
    this.inspected = true;
    return true;
  }

  get hasNearBedRecord(): boolean {
    return this.points.has(2);
  }
}
