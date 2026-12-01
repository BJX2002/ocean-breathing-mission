import { readFileSync } from 'node:fs';

function section(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  expect(from).toBeGreaterThanOrEqual(0);
  expect(to).toBeGreaterThan(from);
  return source.slice(from, to);
}

describe('Chapter 2 experiment and product reveal', () => {
  const source = readFileSync(`${process.cwd()}/src/scenes/Chapter2LabScene.ts`, 'utf8');
  const zh = JSON.parse(readFileSync(`${process.cwd()}/src/i18n/zh-Hant.json`, 'utf8')) as Record<
    string,
    string
  >;
  const en = JSON.parse(readFileSync(`${process.cwd()}/src/i18n/en.json`, 'utf8')) as Record<
    string,
    string
  >;
  const experiment = section(
    source,
    'private showExperimentModal(): void',
    'private showUnlockModal(): void',
  );
  const unlock = section(
    source,
    'private showUnlockModal(): void',
    'private showConsoleModal(): void',
  );

  it('retains the sensing-film drag-and-drop experiment and narration route', () => {
    expect(source).toContain("requested === 'experiment'");
    expect(experiment).toContain("i18n.t('lab.dragFilm')");
    expect(experiment).toContain('setDraggable(film)');
    expect(experiment).toContain("'lab-experiment-guide'");
    expect(experiment).toContain('renderCoachmark(0);');
    expect(experiment).toContain('renderCoachmark(1);');
    expect(experiment).toContain('renderCoachmark(2);');
    expect(experiment).toContain('renderCoachmark(3);');
  });

  it('keeps the three-step principle as a static explanation on reveal', () => {
    expect(unlock).toContain("['01', 1030, 'lab.unlockPrincipleOxygen']");
    expect(unlock).toContain("['02', 1290, 'lab.unlockPrincipleSignal']");
    expect(unlock).toContain("['03', 1550, 'lab.unlockPrincipleData']");
    expect(zh['lab.unlockPrincipleOxygen']).toContain('感測膜');
    expect(en['lab.unlockPrincipleData']).toContain('DO data');
  });

  it('uses a balanced two-column unlock layout with a large product view', () => {
    expect(unlock).toMatch(/1640,\s+920,/);
    expect(unlock).toContain('createResearchSurface(this, 500, 585, 560, 430');
    expect(unlock).toContain(".image(500, 560, 'chapter2-do-sensor-product')");
    expect(unlock).toContain('.setDisplaySize(470, 313)');
    expect(unlock).toContain('const columnDivider = this.add');
    expect(unlock).toContain(".text(1290, 375, i18n.t('lab.unlockPrincipleHeading')");
  });

  it('shows all four confirmed product advantages without an unverified price claim', () => {
    expect(unlock).toContain("[1130, 700, 'lab.unlockAdvantageLongTerm']");
    expect(unlock).toContain("[1450, 700, 'lab.unlockAdvantageMultiPoint']");
    expect(unlock).toContain("[1130, 810, 'lab.unlockAdvantageUv']");
    expect(unlock).toContain("[1450, 810, 'lab.unlockAdvantageReplaceable']");
    expect(unlock).toContain(".text(1290, 625, i18n.t('lab.unlockAdvantagesHeading')");
    expect(zh['lab.unlockAdvantageLongTerm']).toBe('長期監測');
    expect(zh['lab.unlockAdvantageMultiPoint']).toContain('多個地點');
    expect(zh['lab.unlockAdvantageMultiPoint']).toContain('多個深度');
    expect(zh['lab.unlockAdvantageUv']).toContain('紫外光');
    expect(zh['lab.unlockAdvantageReplaceable']).toContain('膜');
    expect(en['lab.unlockAdvantageLongTerm']).toBe('Long-term monitoring');
    expect(Object.values(zh).join(' ')).not.toContain('低成本多點');
  });

  it('sharpens text added by each canvas modal for high-density displays', () => {
    expect(source).toContain('this.time.delayedCall(0, () => this.sharpenVisibleText());');
    expect(source).toContain('Math.min(window.devicePixelRatio || 1, 2)');
    expect(source).toContain('object.setResolution(resolution)');
    expect(source).toContain('object.list.forEach(sharpen)');
  });
});
