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
    expect(labSource).toContain(
      'this.scene.start(SceneKeys.MonitoringMethodPrototype, { inStory: true })',
    );
    expect(sceneSource).toContain(
      "this.scene.start(SceneKeys.Chapter2Lab, { entryScreen: 'summary' })",
    );
    expect(sceneSource).toContain(
      "this.scene.start(SceneKeys.Chapter2Lab, { entryScreen: 'comparison' })",
    );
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
    expect(zhHant['prototype.fixedCoverage']).toContain('點選位置安裝固定探頭');
    expect(zhHant['prototype.fixedCoverage']).toContain('模擬 A／B／C');
    expect(zhHant['prototype.fixedResult']).toContain('本次模擬中，C 點清晨缺少資料');
  });
  it('responds to clicks immediately and shows results without an extra read button', () => {
    const selection = sceneSource.slice(
      sceneSource.indexOf('private selectPoint'),
      sceneSource.indexOf('private createOceanStage'),
    );
    expect(selection).toContain('this.deployAtPoint(index)');
    expect(selection).toContain('if (allPlaced) this.runCurrentMethod()');
    const finish = sceneSource.slice(
      sceneSource.indexOf('private finishRun'),
      sceneSource.indexOf('private inspectResult'),
    );
    expect(finish).toContain('this.completeMethod()');
    expect(finish).toContain('if (this.methodIndex === 1)');
    expect(finish).not.toContain('prototype.inspect2');
    expect(sceneSource).toContain('createNarrationTextSequence');
    expect(sceneSource).toContain('onSkip: unlock');
    expect(sceneSource).toContain('this.feedbackSounds.dispose()');
    const controls = sceneSource.slice(
      sceneSource.indexOf('private createPointControls'),
      sceneSource.indexOf('private selectPoint'),
    );
    expect(controls).toContain("tone: 'primary'");
    expect(controls).toContain("glowTone: 'gold'");
  });
  it('narrates each result, retains completion ticks and accelerates observation', () => {
    expect(sceneSource).toContain('const OBSERVATION_DURATION_MS = 3000');
    expect(sceneSource).not.toContain('this.schedule(5400');
    expect(sceneSource).toContain('this.playMethodNarration(false, this.resultCue)');
    for (const cue of [
      'lab-result-vessel',
      'lab-result-fixed',
      'lab-result-fixed-recorded',
      'lab-result-cleaned',
      'lab-result-sensor',
      'lab-result-missing-depth',
    ]) {
      expect(sceneSource).toContain(cue);
    }
    expect(sceneSource).toContain("this.visited.has(index as MethodIndex) ? '✓ ' : ''");
    expect(sceneSource).toContain('button.setText(this.methodTabLabel(index))');
    expect(sceneSource).toContain('this.resultCue = null');
    expect(zhHant['prototype.inspectFixedResult']).toContain('缺失資料不會補回');
    expect(zhHant['prototype.inspectFixedResult']).not.toContain('故障才需要維修');
  });
});
