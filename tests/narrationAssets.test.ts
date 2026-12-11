import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import narrationCues from '../src/data/narrationCues.json';

const voices = ['can', 'pth', 'eng'] as const;

describe('recorded narration assets', () => {
  it('ships every guided cue in Cantonese, Mandarin, and English', () => {
    expect(Object.keys(narrationCues)).toHaveLength(60);
    for (const cueId of Object.keys(narrationCues)) {
      for (const voice of voices) {
        const audioPath = resolve(`public/runtime-public/audio/narration/${voice}/${cueId}.mp3`);
        expect(statSync(audioPath).size).toBeGreaterThan(10_000);
      }
    }
  });

  it('keeps narration optional and highlights only while a cue is playing', () => {
    const scene = readFileSync(resolve('src/scenes/DiveScene.ts'), 'utf8');
    expect(narrationCues['opening-do-cause'].can).toContain('D O 就係溶解氧');
    expect(narrationCues['opening-do-cause'].can).toContain('持續監測');
    expect(scene).toContain("const questionCue: NarrationCueId = 'report-compare-2'");
    expect(scene).toContain("this.playNarrationCue('dive-mission-brief'");
    expect(scene).not.toContain("this.playNarrationCue('report-food-lesson'");
    expect(scene).not.toContain("this.playNarrationCue('report-food-chain-v2'");
    expect(scene).not.toContain("      'report-fish-gills-question-v5',");
    expect(scene).toContain('automaticKey,');
    expect(scene).not.toContain("this.playNarrationCue('report-do-bridge'");
    expect(scene).toContain("'feedback-correct-v2'");
    expect(scene).toContain('hideHighlightWhenIdle: true');
    expect(scene).not.toContain('button.setEnabled(this.doBridgeNarrationCompleted);');
  });

  it('resets auto-play history for a fresh mission and uses recorded audio in Chapter 2', () => {
    const opening = readFileSync(resolve('src/scenes/OpeningScene.ts'), 'utf8');
    const dive = readFileSync(resolve('src/scenes/DiveScene.ts'), 'utf8');
    const lab = readFileSync(resolve('src/scenes/Chapter2LabScene.ts'), 'utf8');
    const service = readFileSync(resolve('src/services/NarrationService.ts'), 'utf8');
    expect(opening).toContain('narrationService.resetAutomaticStarts();');
    expect(dive).toContain('narrationService.resetAutomaticStarts();');
    expect(lab).toContain("cue: 'lab-demo-vessel'");
    expect(lab).toContain("cue: 'lab-demo-fixed'");
    expect(lab).toContain("cue: 'lab-demo-sensor'");
    expect(lab).toContain("'lab-ending'");
    expect(lab).not.toContain("'lab-investigation-report'");
    expect(lab).not.toContain("'lab-intro-guide'");
    expect(lab).not.toContain("'lab-evidence-guide'");
    expect(lab).toContain("'lab-experiment-guide'");
    expect(lab).not.toContain("'lab-final-quiz-1'");
    expect(lab).not.toContain("'lab-final-quiz-2'");
    expect(lab).toContain('private addModalNarration(');
    expect(lab).toContain("'lab-deployment-result-success'");
    expect(lab).toContain("'lab-result-reason-over-budget'");
    expect(lab).not.toContain('SpeechSynthesisUtterance');
    expect(service).toContain('this.automaticStarts.clear();');
    expect(service).toContain("window.addEventListener('pointerdown', retry, true)");
    expect(service).toContain('callbacks.automaticKey ?? cue');
    expect(service).toContain("url.searchParams.set('v', revision)");
  });

  it('uses cautious causal language and keeps the retired fish page out of active flow', () => {
    const scene = readFileSync(resolve('src/scenes/DiveScene.ts'), 'utf8');
    expect(narrationCues['opening-do-cause'].can).toContain('嚴重而且持續低氧');
    expect(narrationCues['opening-do-cause'].can).toContain('可能死亡');
    expect(narrationCues['opening-do-cause'].can).toContain('唔可以判定生物死亡嘅原因');
    expect(narrationCues['report-compare-2'].can).toContain('仲要收集更多證據');
    expect(narrationCues['lab-demo-sensor'].can).not.toMatch(/保證|完全冇污染/);
    expect(narrationCues['lab-summary-2'].pth).toContain('检查');
    expect(narrationCues['lab-summary-3'].pth).toContain('不会增氧');
    expect(narrationCues['lab-final-quiz-1'].can).not.toContain('選項');
    expect(narrationCues['lab-final-quiz-1'].pth).not.toContain('选项');
    expect(narrationCues['lab-final-quiz-1'].eng).not.toContain('Options');
    expect(narrationCues['lab-final-quiz-1'].can).not.toContain('把這次調查的重點帶走');
    expect(narrationCues['lab-compare-manual'].pth).toContain('一次采样');
    expect(narrationCues['lab-compare-manual'].pth).toContain('时间');
    expect(narrationCues['lab-compare-fixed'].pth).toContain('生物附着');
    expect(narrationCues['lab-compare-sensor'].pth).toContain('多个地点');
    expect(narrationCues['lab-compare-sensor'].pth).toContain('多个深度');
    expect(narrationCues['feedback-correct-v2'].can).toContain('答對咗');
    expect(scene).toContain('this.showChapter1Recap();');
    expect(scene).not.toContain("requested === 'fish-oxygen'");
  });

  it('keeps the DO introduction aligned with its current caution and monitoring bridge', () => {
    expect(narrationCues['opening-do-cause'].can).not.toMatch(/相片|照片/);
    expect(narrationCues['opening-do-cause'].pth).not.toMatch(/相片|照片/);
    expect(narrationCues['opening-do-cause'].eng).not.toMatch(/photo/i);
    expect(narrationCues['opening-do-cause'].pth).toContain('不能判定生物死亡的原因。持续监测');
    expect(narrationCues['opening-do-cause'].eng).toContain(
      'cannot establish why an organism died. Keep monitoring',
    );
  });

  it('supports launch-time narration speed and locks progression during playback', () => {
    const preferences = readFileSync(resolve('src/state/ExperiencePreferences.ts'), 'utf8');
    const menu = readFileSync(resolve('src/scenes/MenuScene.ts'), 'utf8');
    const service = readFileSync(resolve('src/services/NarrationService.ts'), 'utf8');
    const researchUi = readFileSync(resolve('src/ui/ResearchUi.ts'), 'utf8');

    expect(preferences).toContain('type NarrationSpeed = 0.8 | 1 | 1.2');
    expect(preferences).toContain('private narrationSpeed: NarrationSpeed = 1');
    expect(menu).toContain("i18n.t('menu.speedLabel')");
    expect(menu).toContain("i18n.t('menu.speedCornerLabel')");
    expect(menu).toContain('experiencePreferences.setNarrationSpeed(speed)');
    expect(service).toContain(
      'audio.playbackRate = experiencePreferences.getNarrationPlaybackRate()',
    );
    expect(service).toContain('utterance.rate = experiencePreferences.getNarrationPlaybackRate()');
    expect(researchUi).toContain('narrationService.onPlaybackChange');
    expect(researchUi).toContain('!this.narrationPlaying');
  });
});
