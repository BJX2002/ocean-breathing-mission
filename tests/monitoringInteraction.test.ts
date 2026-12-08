import { MonitoringInteraction } from '../src/systems/MonitoringInteraction';
describe('student monitoring choices', () => {
  it('requires a selected point and rejects duplicate or invalid deployments', () => {
    const run = new MonitoringInteraction();
    expect(run.start()).toBe(false);
    expect(run.select(-1)).toBe(false);
    expect(run.select(3)).toBe(false);
    expect(run.select(0)).toBe(true);
    expect(run.select(0)).toBe(false);
    expect(run.points.size).toBe(1);
    expect(run.start()).toBe(true);
    expect(run.select(2)).toBe(false);
    expect(run.start()).toBe(false);
  });
  it('does not invent near-bed data when only surface and midwater are deployed', () => {
    const run = new MonitoringInteraction();
    run.select(0);
    run.select(1);
    run.start();
    expect(run.inspect()).toBe(false);
    run.finish();
    expect(run.inspect()).toBe(true);
    expect(run.hasNearBedRecord).toBe(false);
    expect(run.select(2)).toBe(false);
    expect(run.inspect()).toBe(false);
  });
  it('retries with fresh choices and records only the deployed points', () => {
    const run = new MonitoringInteraction();
    expect(run.finished).toBe(false);
    expect(run.inspected).toBe(false);
    run.select(2);
    run.start();
    run.finish();
    run.inspect();
    expect(run.hasNearBedRecord).toBe(true);
    expect([...run.points]).toEqual([2]);
  });
  it('waits for the physical placement before observation or another placement', () => {
    const run = new MonitoringInteraction();
    expect(run.beginPlacement(0)).toBe(true);
    expect(run.beginPlacement(1)).toBe(false);
    expect(run.start()).toBe(false);
    expect(run.finishPlacement()).toBe(false);
    expect(run.beginPlacement(0)).toBe(false);
    expect(run.beginPlacement(1)).toBe(true);
    expect(run.finishPlacement()).toBe(false);
    expect(run.beginPlacement(2)).toBe(true);
    expect(run.finishPlacement()).toBe(true);
    expect(run.start()).toBe(true);
    run.finish();
    expect(run.beginPlacement(1)).toBe(false);
  });
  it('rejects fractional point indices', () => {
    expect(new MonitoringInteraction().beginPlacement(1.5)).toBe(false);
  });
});
