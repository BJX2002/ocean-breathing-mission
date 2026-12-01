import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({
  default: {
    GameObjects: { Events: { DESTROY: 'destroy' } },
    Input: {
      Events: { POINTER_OVER: 'over', POINTER_OUT: 'out', POINTER_DOWN: 'down', POINTER_UP: 'up' },
    },
  },
}));
vi.mock('../src/services/NarrationService', () => ({
  narrationService: {
    onPlaybackChange: (callback: (playing: boolean) => void) => {
      callback(false);
      return () => {};
    },
  },
}));

import { ResearchButton } from '../src/ui/ResearchUi';

class Display extends EventEmitter {
  scale = 1;
  children: Display[] = [];
  setScale(value: number): this {
    this.scale = value;
    return this;
  }
  setDepth(): this {
    return this;
  }
  setSize(): this {
    return this;
  }
  setAlpha(): this {
    return this;
  }
  setOrigin(): this {
    return this;
  }
  setInteractive(): this {
    return this;
  }
  disableInteractive(): this {
    return this;
  }
  clear(): this {
    return this;
  }
  fillStyle(): this {
    return this;
  }
  fillRoundedRect(): this {
    return this;
  }
  lineStyle(): this {
    return this;
  }
  strokeRoundedRect(): this {
    return this;
  }
  add(children: Display[]): this {
    this.children.push(...children);
    return this;
  }
}

describe('research button pointer feedback', () => {
  it('keeps edge hit targets full size throughout pressing and fires once on release', () => {
    const scene = {
      add: {
        container: () => new Display(),
        graphics: () => new Display(),
        text: () => new Display(),
        rectangle: () => new Display(),
      },
      tweens: { add: () => ({ stop: vi.fn() }) },
    };
    const callback = vi.fn();
    const button = new ResearchButton(scene as never, 100, 100, 220, 64, '拍照');
    button.onPress(callback);
    const root = button.root as unknown as Display;
    const hit = root.children[3]!;
    hit.emit('over');
    hit.emit('down');
    expect(root.scale * hit.scale).toBe(1);
    expect(root.children[1]!.scale).toBeLessThan(1);
    hit.emit('up');
    expect(callback).toHaveBeenCalledTimes(1);
    button.setEnabled(false);
    hit.emit('down');
    hit.emit('up');
    expect(callback).toHaveBeenCalledTimes(1);
    expect(root.children[1]!.scale).toBe(1);
  });
});
