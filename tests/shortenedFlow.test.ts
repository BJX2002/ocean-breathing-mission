import { readFileSync } from 'node:fs';
import cues from '../src/data/narrationCues.json';
import zh from '../src/i18n/zh-Hant.json';
import en from '../src/i18n/en.json';

const method = readFileSync('src/scenes/MonitoringMethodPrototypeScene.ts', 'utf8');
describe('shortened result flow', () => {
  it('unlocks completed results before optional narration and stops audio when leaving', () => {
    const result = method.slice(method.indexOf('    this.completeMethod();'));
    expect(result.indexOf('this.completeMethod();')).toBeLessThan(
      result.indexOf('this.playMethodNarration(false, this.resultCue)'),
    );
    const next = method.slice(
      method.indexOf('this.nextButton ='),
      method.indexOf('private bindKeyboardControls'),
    );
    expect(next).toContain('allowDuringNarration: true');
    expect(method).toContain('resultCue !== undefined && this.runCompleted');
    expect(method).toContain('(narrationService.isPlaying() && !this.runCompleted)');
    const show = method.slice(
      method.indexOf('private showMethod'),
      method.indexOf('private createPointControls'),
    );
    expect(show.indexOf('narrationService.stop()')).toBeLessThan(
      show.indexOf('this.methodRoot?.destroy'),
    );
    expect(method).toContain('onStop: unlock');
  });
  it('keeps every result to one spoken sentence in all three languages', () => {
    for (const id of [
      'lab-result-vessel',
      'lab-result-fixed',
      'lab-result-fixed-recorded',
      'lab-result-cleaned',
      'lab-result-sensor',
      'lab-result-missing-depth',
    ] as const) {
      for (const voice of ['can', 'pth', 'eng'] as const) {
        expect(cues[id][voice].match(/[。.!?！？]/g)).toHaveLength(1);
      }
    }
  });
});

describe('concise operation narration', () => {
  it('keeps instructions short and leaves sensor limitations visible', () => {
    for (const id of ['lab-demo-vessel', 'lab-demo-fixed', 'lab-demo-sensor'] as const) {
      expect(cues[id].pth.length).toBeLessThan(65);
      expect(zh[`narrationCaption.${id}`].length).toBeLessThan(65);
      expect(en[`narrationCaption.${id}`]).toBe(cues[id].eng);
    }
    expect(zh['prototype.sensorDisclaimer']).toContain('不會增氧');
    expect(method).toContain("i18n.t('prototype.sensorDisclaimer')");
    expect(zh['prototype.disclaimer']).toContain('教育模擬');
    expect(cues['lab-result-fixed'].pth).toContain('本次模拟');
    expect(cues['lab-result-sensor'].pth).toContain('本次模拟');
  });
  it('does not highlight an unspoken third step in the shortened principle narration', () => {
    const source = readFileSync('src/scenes/Chapter2LabScene.ts', 'utf8');
    const start = source.indexOf(
      "      'lab-experiment-guide',",
      source.indexOf('private showExperimentModal'),
    );
    const narration = source.slice(start, source.indexOf('    const onDrag', start));
    expect(narration).toContain('step1,');
    expect(narration).toContain('step2,');
    expect(narration).toContain('note,');
    expect(narration).not.toContain('step3,');
    expect(zh['lab.experimentDisclaimer']).toContain('原理模擬');
  });
});
