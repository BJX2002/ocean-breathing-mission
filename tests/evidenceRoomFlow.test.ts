import { readFileSync } from 'node:fs';

function section(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  expect(from).toBeGreaterThanOrEqual(0);
  expect(to).toBeGreaterThan(from);
  return source.slice(from, to);
}

describe('streamlined Chapter 1 evidence-room flow', () => {
  const source = readFileSync(`${process.cwd()}/src/scenes/DiveScene.ts`, 'utf8');

  it('opens the then-and-now comparison directly after the two-stop field survey', () => {
    const completion = section(
      source,
      'private completeChapter1(): void',
      'private showPastPresentComparison(): void',
    );
    expect(completion).toContain('this.showPastPresentComparison()');
    expect(completion).not.toContain('FoodWebPuzzle');
  });

  it('moves from the photo comparison directly to the two-question recap', () => {
    const comparison = section(
      source,
      'private showPastPresentComparison(): void',
      'private createTodayPhotoCard(',
    );
    expect(comparison).toContain('this.showChapter1Recap()');
    expect(comparison).not.toContain('this.showDoQuestion()');
    expect(comparison).not.toContain('showFoodChainLesson');
    expect(comparison).not.toContain('galleryContinue');
    expect(comparison).not.toContain('report.compareVisibleQuestion');
    expect(comparison).toContain('questionText, ...choiceButtons.map');
    expect(comparison).toContain('if (advanced) return;');
    expect(source).not.toContain('private showFoodChainLesson(): void');
  });

  it('uses only the two retained locations in the today-photo gallery', () => {
    expect(source).toContain("['station-1', 'station-3'].forEach");
    expect(source).toContain('const complete = viewedStations.size === 2;');
    expect(source).toContain('if (viewedStations.size < 2 || answered)');
  });

  it('keeps the quick recap to two non-food-chain questions', () => {
    const recap = section(source, 'private showChapter1Recap(): void', 'showDoQuestion(): void');
    expect(recap).toContain("question: 'report.recap.q1'");
    expect(recap).toContain("question: 'report.recap.q2'");
    expect(recap).not.toContain("question: 'report.recap.q3'");
    expect(recap).not.toContain("question: 'report.recap.q4'");
  });
});
