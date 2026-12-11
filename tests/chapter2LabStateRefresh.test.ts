import { readFileSync } from 'node:fs';

function section(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  expect(from).toBeGreaterThanOrEqual(0);
  expect(to).toBeGreaterThan(from);
  return source.slice(from, to);
}

describe('Chapter 2 lab state refresh', () => {
  it('keeps workstation bubble text readable against its pale background', () => {
    const source = readFileSync(`${process.cwd()}/src/scenes/Chapter2LabScene.ts`, 'utf8');
    const bubble = section(source, 'private updateScientistBubble(', 'private createScientist(');
    const foreground = bubble.match(/color: '#([0-9a-f]{6})'/i)?.[1];
    const background = bubble.match(/fillStyle\(0x([0-9a-f]{6})/i)?.[1];
    expect(foreground).toBeDefined();
    expect(background).toBeDefined();
    const luminance = (hex: string): number => {
      const channels = [0, 2, 4].map((offset) => {
        const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return channels.reduce(
        (sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index]!,
        0,
      );
    };
    const light = luminance(background!);
    const dark = luminance(foreground!);
    expect((Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05)).toBeGreaterThanOrEqual(
      4.5,
    );
  });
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
      'private showExperimentModal(): void',
    );

    expect(refreshZoneStates).toContain('this.updateScientistBubble(this.highlightedZoneId);');
  });
});
