import { readFileSync } from 'node:fs';

function section(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  expect(from).toBeGreaterThanOrEqual(0);
  expect(to).toBeGreaterThan(from);
  return source.slice(from, to);
}

describe('Chapter 2 lab state refresh', () => {
  it('overrides a previous summary entry when replaying from chapter select', () => {
    const menu = readFileSync(`${process.cwd()}/src/scenes/MenuScene.ts`, 'utf8');
    const startChapter = section(menu, 'private startChapter(', 'private addChapterCard(');
    expect(startChapter).toContain(
      "this.scene.start(SceneKeys.Chapter2Lab, { entryScreen: 'lab-intro' });",
    );
    const lab = readFileSync(`${process.cwd()}/src/scenes/Chapter2LabScene.ts`, 'utf8');
    expect(lab).toContain("if (requested === 'lab-intro') return;");
    expect(lab).toContain('this.entryScreen = data?.entryScreen ?? null;');
  });
  it('refreshes the active researcher bubble whenever zone state changes', () => {
    const source = readFileSync(`${process.cwd()}/src/scenes/Chapter2LabScene.ts`, 'utf8');
    const refreshZoneStates = section(
      source,
      'private refreshZoneStates(): void',
      'private showProductHandoff(): void',
    );

    expect(refreshZoneStates).toContain('this.updateScientistBubble(this.highlightedZoneId);');
  });
});
