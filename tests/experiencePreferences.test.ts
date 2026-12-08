import { afterEach, describe, expect, it } from 'vitest';
import { experiencePreferences } from '../src/state/ExperiencePreferences';

describe('narration speed baseline', () => {
  afterEach(() => experiencePreferences.setNarrationSpeed(1));

  it('defaults to normal while retaining the former comfortable 1.2x rate', () => {
    expect(experiencePreferences.getNarrationSpeed()).toBe(1);
    expect(experiencePreferences.getNarrationPlaybackRate()).toBe(1.2);
  });

  it.each([[0.8, 0.96], [1, 1.2], [1.2, 1.44]] as const)(
    'maps the displayed %s multiplier to playback rate %s',
    (selection, playbackRate) => {
      experiencePreferences.setNarrationSpeed(selection);
      expect(experiencePreferences.getNarrationSpeed()).toBe(selection);
      expect(experiencePreferences.getNarrationPlaybackRate()).toBe(playbackRate);
    },
  );
});
