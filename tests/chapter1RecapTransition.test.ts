import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrationService } from '../src/services/NarrationService';

class FakeAudio extends EventTarget {
  preload = '';
  playbackRate = 1;
  play = vi.fn().mockResolvedValue(undefined);
  pause = vi.fn();
  load = vi.fn();
  setAttribute = vi.fn();
  removeAttribute = vi.fn();
}

afterEach(() => {
  narrationService.stop();
  vi.unstubAllGlobals();
});

describe('Chapter 1 recap narration transition', () => {
  it('skipping feedback cleans up and advances exactly once', () => {
    vi.stubGlobal('Audio', FakeAudio);
    let question = 1;
    const cleanup = vi.fn();
    const advance = vi.fn(() => {
      question += 1;
    });
    narrationService.play('feedback-correct-v2', {
      onStop: cleanup,
      onComplete: advance,
      onError: advance,
    });
    narrationService.skip();
    narrationService.skip();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(advance).toHaveBeenCalledTimes(1);
    expect(question).toBe(2);
  });

  it('stopping feedback to leave a page does not advance the quiz', () => {
    vi.stubGlobal('Audio', FakeAudio);
    const advance = vi.fn();
    narrationService.play('feedback-correct-v2', {
      onComplete: advance,
      onError: advance,
    });
    narrationService.stop();
    expect(advance).not.toHaveBeenCalled();
  });

  it('the scene separates stop cleanup from error advancement', () => {
    const scene = readFileSync('src/scenes/DiveScene.ts', 'utf8');
    const wrapper = scene.slice(scene.indexOf('  private playNarrationCue('));
    expect(wrapper).toContain('onStop: stopPulse,');
    expect(wrapper).not.toMatch(/onStop:\s*\(\) => \{[^}]*options\.onError/s);
    const recap = scene.slice(
      scene.indexOf('  private showChapter1Recap()'),
      scene.indexOf('  showDoQuestion()'),
    );
    expect(recap).toContain('if (advanced) return;');
  });
});
