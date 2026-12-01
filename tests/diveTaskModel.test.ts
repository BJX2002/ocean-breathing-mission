import { describe, expect, it } from 'vitest';
import {
  DIVE_FIELD_TASK_COUNT,
  DIVE_FIELD_TASKS,
  getRequiredSpeciesForStation,
  getTaskIndexForStation,
  REQUIRED_DIVE_SPECIES_IDS,
} from '../src/ui/DiveTaskModel';

describe('Chapter 1 two-stop field survey', () => {
  it('merges each station and representative organism into one task', () => {
    expect(DIVE_FIELD_TASK_COUNT).toBe(2);
    expect(DIVE_FIELD_TASKS.map((task) => task.kind)).toEqual(['station', 'station']);
    expect(DIVE_FIELD_TASKS[0]).toMatchObject({
      kind: 'station',
      stationId: 'cs-1',
      mergedSpeciesId: 'blue-damselfish',
    });
    expect(DIVE_FIELD_TASKS[1]).toMatchObject({
      kind: 'station',
      stationId: 'cs-3',
      mergedSpeciesId: 'sea-cucumber',
    });
  });

  it('binds the two retained stations to their representative organisms', () => {
    expect(getRequiredSpeciesForStation('cs-1')).toBe('blue-damselfish');
    expect(getRequiredSpeciesForStation('cs-2')).toBeNull();
    expect(getRequiredSpeciesForStation('cs-3')).toBe('sea-cucumber');
    expect(REQUIRED_DIVE_SPECIES_IDS).toEqual(['blue-damselfish', 'sea-cucumber']);
  });

  it('provides stable station entry points for visual-QA routes', () => {
    expect(getTaskIndexForStation('cs-1')).toBe(0);
    expect(getTaskIndexForStation('cs-2')).toBe(-1);
    expect(getTaskIndexForStation('cs-3')).toBe(1);
    expect(getTaskIndexForStation('unknown')).toBe(-1);
  });
});
