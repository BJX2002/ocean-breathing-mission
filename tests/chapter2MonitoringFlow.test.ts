import { readFileSync } from 'node:fs';

const zh = JSON.parse(readFileSync(`${process.cwd()}/src/i18n/zh-Hant.json`, 'utf8')) as Record<
  string,
  string
>;
const en = JSON.parse(readFileSync(`${process.cwd()}/src/i18n/en.json`, 'utf8')) as Record<
  string,
  string
>;

function section(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  expect(from).toBeGreaterThanOrEqual(0);
  expect(to).toBeGreaterThan(from);
  return source.slice(from, to);
}

describe('Chapter 2 monitoring teaching flow', () => {
  const source = readFileSync(`${process.cwd()}/src/scenes/Chapter2LabScene.ts`, 'utf8');

  it('compares the three real recording methods with supplied product imagery', () => {
    const comparison = section(
      source,
      'private showMonitoringComparisonModal(): void',
      'private showDeploymentModal(): void',
    );
    expect(comparison).toContain("imageKey: 'chapter2-method-boat-sampling'");
    expect(comparison).toContain("imageKey: 'chapter2-method-traditional-fixed-probe'");
    expect(comparison).toContain("imageKey: 'chapter2-do-sensor-product'");
    expect(comparison).toContain("'lab-compare-manual'");
    expect(comparison).toContain("'lab-compare-fixed'");
    expect(comparison).toContain("'lab-compare-sensor'");
    expect(comparison).toContain('createNarrationTextSequence');
    expect(comparison).not.toContain('new DoTimelineChart(');
  });

  it('routes the old deployment entry to the simplified 24-hour story', () => {
    const entry = section(
      source,
      'private showDeploymentModal(): void',
      'private showDeploymentStoryModal(): void',
    );
    expect(entry).toContain('this.showDeploymentStoryModal();');
    expect(entry).toContain('return;');
  });

  it('resumes at the learning summary after chapter 2 is already complete', () => {
    const entry = section(
      source,
      'private showConsoleModal(): void',
      'private showMonitoringComparisonModal(): void',
    );
    expect(entry).toContain('if (this.consoleVisited)');
    expect(entry).toContain('this.showLearningSummary();');
  });

  it('shows vessel sampling as one visit followed by a data gap', () => {
    const story = section(
      source,
      'private showDeploymentStoryModal(): void',
      'private showDeploymentResultModal(): void',
    );
    expect(story).toContain("image: 'chapter2-method-boat-sampling'");
    expect(story).toContain('const animateVessel = (): void => {');
    expect(story).toContain("i18n.t('lab.demoVesselReading')");
    expect(story).toContain("i18n.t('lab.demoVesselGap')");
    expect(story).toContain("cue: 'lab-demo-vessel'");
  });

  it('animates gradual fixed-probe fouling and a possible signal gap', () => {
    const story = section(
      source,
      'private showDeploymentStoryModal(): void',
      'private showDeploymentResultModal(): void',
    );
    expect(story).toContain("image: 'chapter2-method-traditional-fixed-probe'");
    expect(story).toContain('const animateFixed = (): void => {');
    expect(story).toContain('for (let index = 0; index < 9; index += 1)');
    expect(story).toContain("i18n.t('lab.demoFixedFouling')");
    expect(story).toContain("i18n.t('lab.demoFixedSignalGap')");
    expect(story).toContain("cue: 'lab-demo-fixed'");
  });

  it('uses the product image for a multi-location, multi-depth sensor animation', () => {
    const story = section(
      source,
      'private showDeploymentStoryModal(): void',
      'private showDeploymentResultModal(): void',
    );
    expect(story).toContain("image: 'chapter2-do-sensor-product'");
    expect(story).toContain('const animateSensor = (): void => {');
    expect(story).toContain('const nodePositions = [');
    expect(story).toContain("i18n.t('lab.demoSensorUv')");
    expect(story).toContain("i18n.t('lab.demoSensorFilm')");
    expect(story).toContain("cue: 'lab-demo-sensor'");
    expect(zh['lab.demoSensorBody']).toContain('不同地點與深度');
    expect(zh['lab.demoSensorBody']).toContain('有助抑制生物附著');
    expect(en['lab.demoSensorBody']).not.toContain('never');
  });

  it('finishes the previews at the learning summary and keeps phrase highlights', () => {
    const story = section(
      source,
      'private showDeploymentStoryModal(): void',
      'private showDeploymentResultModal(): void',
    );
    expect(story).toContain('createNarrationTextSequence(');
    expect(story).toContain('onProgress: (progress) => narrationSequence?.setProgress(progress)');
    expect(story).toContain('this.showLearningSummary();');
    expect(story).toContain('this.consoleVisited = true;');
    expect(story).toContain('if (activeIndex === methods.length - 1)');
    expect(story).toContain('later(1350');
    expect(story).not.toContain("root.once('destroy', () => clearAnimation())");
    expect(story).toContain("root.once('destroy', () => {");
  });

  it('keeps the summary focused on evidence and monitoring, not fish anatomy', () => {
    const summary = section(
      source,
      'private showLearningSummary(): void',
      'private showScientistCertificate(): void',
    );
    expect(summary).toContain("title: 'lab.summaryEvidenceTitle'");
    expect(summary).toContain("title: 'lab.summarySensorTitle'");
    expect(summary).toContain("i18n.t('lab.summaryNetwork')");
    expect(zh['lab.summaryOceanBody']).not.toContain('魚鰓');
    expect(en['lab.summaryOceanBody']).not.toContain('gills');
  });
});
