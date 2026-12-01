export type DiveFieldTask =
  | {
      readonly kind: 'station';
      readonly stationId: string;
      readonly stationNumber: 1 | 2 | 3;
      /** The station photograph also records its nearby representative organism. */
      readonly mergedSpeciesId?: string;
    }
  | {
      readonly kind: 'subject';
      readonly stationId: string;
      readonly stationNumber: 1 | 2 | 3;
      readonly speciesId: string;
    };

/**
 * The streamlined Chapter 1 survey keeps two contrasting locations. Each
 * repeat photograph also records its nearby representative organism, so the
 * learner does not have to repeat a second close-up step.
 */
export const DIVE_FIELD_TASKS: readonly DiveFieldTask[] = [
  {
    kind: 'station',
    stationId: 'cs-1',
    stationNumber: 1,
    mergedSpeciesId: 'blue-damselfish',
  },
  {
    kind: 'station',
    stationId: 'cs-3',
    stationNumber: 3,
    mergedSpeciesId: 'sea-cucumber',
  },
] as const;

export const DIVE_FIELD_TASK_COUNT = DIVE_FIELD_TASKS.length;

export const REQUIRED_DIVE_SPECIES_IDS = DIVE_FIELD_TASKS.flatMap((task) =>
  task.kind === 'subject'
    ? [task.speciesId]
    : task.mergedSpeciesId === undefined
      ? []
      : [task.mergedSpeciesId],
);

export function getDiveFieldTask(index: number): DiveFieldTask | null {
  return DIVE_FIELD_TASKS[index] ?? null;
}

export function getTaskIndexForStation(stationId: string): number {
  return DIVE_FIELD_TASKS.findIndex(
    (task) => task.kind === 'station' && task.stationId === stationId,
  );
}

export function getRequiredSpeciesForStation(stationId: string): string | null {
  const task = DIVE_FIELD_TASKS.find(
    (candidate) =>
      candidate.stationId === stationId &&
      (candidate.kind === 'subject' || candidate.mergedSpeciesId !== undefined),
  );
  if (task === undefined) return null;
  return task.kind === 'subject' ? task.speciesId : (task.mergedSpeciesId ?? null);
}
