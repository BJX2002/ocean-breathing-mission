import { readFileSync } from 'node:fs';

describe('Chapter 2 monitoring-method animation', () => {
  const sceneSource = readFileSync(
    `${process.cwd()}/src/scenes/MonitoringMethodPrototypeScene.ts`,
    'utf8',
  );
  const zhHant = JSON.parse(
    readFileSync(`${process.cwd()}/src/i18n/zh-Hant.json`, 'utf8'),
  ) as Record<string, string>;
  const labSource = readFileSync(`${process.cwd()}/src/scenes/Chapter2LabScene.ts`, 'utf8');

  it('connects the photo comparison, three sequential animations and learning summary', () => {
    expect(labSource).toContain('this.scene.start(SceneKeys.MonitoringMethodPrototype, { inStory: true })');
    expect(sceneSource).toContain("this.scene.start(SceneKeys.Chapter2Lab, { entryScreen: 'summary' })");
    expect(sceneSource).toContain("this.scene.start(SceneKeys.Chapter2Lab, { entryScreen: 'comparison' })");
    expect(sceneSource).toContain('this.visited.add(this.methodIndex)');
    expect(sceneSource).toContain('if (this.inStory && index > furthest) return;');
    expect(sceneSource).toContain('this.runCompleted = true;');
    expect(sceneSource).toContain('this.showMethod(currentMethod, false);');
  });

  it('shows the three methods through the same pupil-friendly 24-hour comparison', () => {
    expect(sceneSource).toContain('animateVessel()');
    expect(sceneSource).toContain('animateFixedProbe()');
    expect(sceneSource).toContain('animateSensorNetwork()');
    expect(sceneSource).toContain('createTimeBand');
    expect(sceneSource).toContain('showTimeResult');
    expect(sceneSource).toContain('fitImageInside');
    expect(sceneSource).toContain('createResearchVessel');
    expect(sceneSource).toContain('FIXED_PROBE_SITE_X');
    expect(sceneSource).toContain('createFixedBuoy');
    expect(sceneSource).not.toContain('◢▰▰▰');
  });

  it('leaves one vessel sample, a fixed-probe gap and a full sensor record', () => {
    expect(sceneSource).toContain('this.showTimeResult(0)');
    expect(sceneSource).toContain('this.showTimeResult(1)');
    expect(sceneSource).toContain('this.showTimeResult(2)');
    expect(sceneSource).not.toContain('DoTimelineChart');
  });

  it('keeps the product claims cautious and the simulation status visible', () => {
    expect(zhHant['lab.demoSensorUv']).toContain('有助抑制');
    expect(zhHant['lab.demoSensorFilm']).toContain('可替換');
    expect(zhHant['prototype.disclaimer']).toContain('教育模擬');
    expect(zhHant['prototype.disclaimer']).not.toContain('實時海域評估。');
    expect(zhHant['prototype.fixedCoverage']).toContain('分別安裝三個固定探頭');
    expect(zhHant['prototype.fixedCoverage']).toContain('模擬 A／B／C');
    expect(zhHant['prototype.fixedResult']).toContain('以其中一個近海床點為例');
  });
});
