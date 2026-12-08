import { ReturnDockGate } from '../src/systems/ReturnDockGate';

describe('automatic return to the research vessel', () => {
  it('requires completed surveys and a deliberate arrival', () => {
    const gate = new ReturnDockGate();
    for (let i = 0; i < 10; i++) expect(gate.update(false, true, 100)).toBe(false);
    for (let i = 0; i < 5; i++) expect(gate.update(true, true, 100)).toBe(false);
    expect(gate.update(true, true, 100)).toBe(true);
  });
  it('does not reopen the report until the diver leaves and returns', () => {
    const gate = new ReturnDockGate();
    for (let i = 0; i < 6; i++) gate.update(true, true, 100);
    for (let i = 0; i < 20; i++) expect(gate.update(true, true, 100)).toBe(false);
    gate.update(true, false, 100);
    for (let i = 0; i < 5; i++) expect(gate.update(true, true, 100)).toBe(false);
    expect(gate.update(true, true, 100)).toBe(true);
  });
  it('does not treat a stalled frame as an arrival', () => {
    expect(new ReturnDockGate().update(true, true, 10000)).toBe(false);
  });
});
