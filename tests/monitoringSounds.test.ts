import { afterEach, describe, expect, it, vi } from 'vitest';
import { MonitoringSounds } from '../src/systems/MonitoringSounds';

describe('monitoring sound feedback', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('never initializes audio while muted', () => {
    const constructor = vi.fn();
    vi.stubGlobal('AudioContext', constructor);
    const sounds = new MonitoringSounds();
    sounds.muted = true;
    sounds.play('place');
    expect(constructor).not.toHaveBeenCalled();
  });
  it('does not interrupt gameplay when audio is unavailable', () => {
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor() {
          throw new Error('blocked');
        }
      },
    );
    const sounds = new MonitoringSounds();
    expect(() => sounds.play('blocked')).not.toThrow();
    expect(() => sounds.dispose()).not.toThrow();
  });
});
