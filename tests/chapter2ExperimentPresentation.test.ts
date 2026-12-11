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
    expect(zh['lab.experimentTitle']).toBe('製作新一代溶解氧傳感器');
    expect(zh['lab.dragFilm']).toContain('放置感測膜');
    expect(zh['lab.scienceNote']).toContain('光照感測膜');
    expect(zh['lab.scienceNote']).not.toContain('陽光');
    expect(source).toContain("requested === 'experiment'");
    expect(experiment).toContain("i18n.t('lab.dragFilm')");
    expect(experiment).toContain('setDraggable(film)');
    expect(experiment).toContain("'lab-experiment-guide'");
    expect(experiment).toContain('renderCoachmark(0);');
    expect(experiment).toContain('renderCoachmark(1);');
    expect(experiment).toContain('renderCoachmark(2);');
    expect(experiment).toContain('renderCoachmark(3);');
  });

  it('tracks the principle once, then highlights the product advantages', () => {
    expect(experiment).toContain("text.text === i18n.t('lab.experimentTitle')");
    expect(unlock).not.toContain('principleTexts');
    expect(unlock).toContain('...advantageTexts,');
  });

  it('always names biological fouling explicitly in Chinese suppression copy', () => {
    const cues = readFileSync(`${process.cwd()}/src/data/narrationCues.json`, 'utf8');
    expect(JSON.stringify(zh)).not.toMatch(/抑制附[著着]/);
    expect(cues).not.toMatch(/抑制附[著着]/);
    expect(zh['lab.unlockAdvantageUv']).toContain('抑制生物附著');
  });

  it('keeps summary punctuation attached to its sentence', () => {
    for (const key of [
      'lab.summaryOceanBody',
      'lab.summaryEvidenceBody',
      'lab.summarySensorBody',
    ]) {
      const lines = zh[key]!.split('\n');
      expect(lines.length).toBeGreaterThan(1);
      for (const line of lines) {
        expect(line).not.toMatch(/^[，。；]/);
        expect(line.length).toBeLessThanOrEqual(15);
      }
    }
  });

  it('does not repeat the principle after completing the experiment', () => {
    expect(unlock).not.toContain('lab.unlockPrinciple');
    expect(unlock).toContain('lab.unlockAdvantagesHeading');
  });

  it('uses a balanced two-column unlock layout with a large product view', () => {
    expect(unlock).toMatch(/1640,\s+920,/);
    expect(unlock).toContain('createResearchSurface(this, 500, 585, 560, 430');
    expect(unlock).toContain(".image(500, 560, 'chapter2-do-sensor-product')");
    expect(unlock).toContain('.setDisplaySize(470, 313)');
    expect(unlock).toContain('const columnDivider = this.add');
    expect(unlock).toContain(".text(1290, 390, i18n.t('lab.unlockAdvantagesHeading')");
  });

  it('shows all four confirmed product advantages without an unverified price claim', () => {
    expect(unlock).toContain("[1130, 510, 'lab.unlockAdvantageLongTerm']");
    expect(unlock).toContain("[1450, 510, 'lab.unlockAdvantageMultiPoint']");
    expect(unlock).toContain("[1130, 710, 'lab.unlockAdvantageUv']");
    expect(unlock).toContain("[1450, 710, 'lab.unlockAdvantageReplaceable']");
    expect(unlock).toContain(".text(1290, 390, i18n.t('lab.unlockAdvantagesHeading')");
    expect(zh['lab.unlockAdvantageLongTerm']).toBe('長期監測');
    expect(zh['lab.unlockAdvantageMultiPoint']).toContain('多個地點');
    expect(zh['lab.unlockAdvantageMultiPoint']).toContain('多個深度');
    expect(zh['lab.unlockAdvantageUv']).toContain('特殊設計有助');
    expect(zh['lab.unlockAdvantageReplaceable']).toContain('持續監測');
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

describe('spoken page headings', () => {
  it('highlights the summary heading before the first takeaway', () => {
    const source = readFileSync(`${process.cwd()}/src/scenes/Chapter2LabScene.ts`, 'utf8');
    expect(source).toContain("text.text === i18n.t('lab.summaryTitle')");
    expect(source).toContain('index === 0 ? [summaryTitleTargets] : []');
  });
});
