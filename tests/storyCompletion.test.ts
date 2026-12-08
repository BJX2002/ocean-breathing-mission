import { readFileSync } from 'node:fs';
import zh from '../src/i18n/zh-Hant.json';
import en from '../src/i18n/en.json';
import cues from '../src/data/narrationCues.json';

const read = (path: string): string => readFileSync(`${process.cwd()}/${path}`, 'utf8');

describe('investigation story and completion', () => {
  it('removes repeated dive interruptions and bridges chapters through monitoring needs', () => {
    const dive = read('src/scenes/DiveScene.ts');
    expect(dive).not.toContain("this.showStatus(`${i18n.t('dive.hudMooringLocated')}");
    expect(dive).not.toContain('!debugScreenRequested) this.showMissionBriefing()');
    expect(dive).toMatch(/'handoff\.monitoring',\s*'chapter-monitoring-bridge'/);
    expect(zh['handoff.monitoring.note']).toContain('並不會直接替海洋補氧');
  });

  it('restores observation after placement and labels the fouling dots', () => {
    const method = read('src/scenes/MonitoringMethodPrototypeScene.ts');
    expect(method).toContain("setText(i18n.t('prototype.observeNow'))");
    expect(method).toContain('this.interaction.beginPlacement(index)');
    expect(method).toContain("i18n.t('prototype.foulingLegend')");
    expect(zh['prototype.foulingLegend']).toContain('生物附著');
    const opening = read('src/scenes/OpeningScene.ts');
    expect(opening).not.toContain('[text, mainConsequence]');
  });
  it('keeps the assignment consistent with two survey stations in both languages', () => {
    expect(zh['handoff.dive.step1']).toContain('兩個');
    expect(en['handoff.dive.step1']).toContain('two');
    expect(zh['dive.missionBriefProgress']).toContain('兩個');
    expect(en['dive.missionBriefProgress']).toContain('two');
    expect(cues['opening-dive-handoff'].can).toContain('兩個');
    const opening = read('src/scenes/OpeningScene.ts');
    const handoff = opening.slice(
      opening.indexOf('private goToDive()'),
      opening.indexOf('private readonly onEscape'),
    );
    expect(handoff.indexOf('createStoryHandoff')).toBeLessThan(handoff.indexOf('this.scene.start'));
  });

  it('does not award a certificate for opening a preview or solving just one question', () => {
    const lab = read('src/scenes/Chapter2LabScene.ts');
    expect(lab).toContain('this.finalQuizPassed.add(1)');
    expect(lab).toContain('this.finalQuizPassed.add(2)');
    const certificate = lab.slice(lab.indexOf('private showScientistCertificate()'));
    expect(certificate).toMatch(
      /if \(this.finalQuizPassed.size < 2\)\s*\{\s*this.showFinalQuiz\(\);\s*return;/,
    );
    expect(lab).toContain("gameState.completedMissionIds.includes('m1-first-dive')");
    expect(zh['investigation.fieldPending']).toContain('預覽不代替完成');
  });

  it('preserves scientific uncertainty and the role of monitoring in the learner report', () => {
    expect(zh['lab.finalQuizB']).toContain('證據缺口');
    expect(zh['investigation.evidenceBody']).toContain('不能證明');
    expect(zh['certificate.promise']).toContain('並不會直接替海洋補氧');
    expect(en['certificate.promise']).toContain('sensors do not add oxygen');
    expect(cues['lab-ending'].can).toContain('唔會直接替海洋補氧');
  });

  it('replays monitoring without losing the earned certificate', () => {
    const lab = read('src/scenes/Chapter2LabScene.ts');
    const method = read('src/scenes/MonitoringMethodPrototypeScene.ts');
    expect(lab).toContain('this.scene.sleep();');
    expect(lab).toContain('{ certificateReplay: true }');
    expect(method).toContain('this.scene.wake(SceneKeys.Chapter2Lab)');
    expect(zh['certificate.localScientist']).toContain('香港的海洋科學家');
  });

  it('keeps the dead-zone illustration cautious and cleans up narration', () => {
    const story = read('src/ui/DeadZoneStory.ts');
    expect(zh['deadZone.step2']).toContain('嚴重而持續');
    expect(zh['deadZone.step2']).toContain('可能');
    expect(zh['deadZone.note']).toContain('不代表所有生物');
    expect(story).toContain('onSkip:');
    expect(story).toContain('sequence.destroy()');
    expect(story).not.toContain('mg/L');
  });

  it('cleans up briefing narration when leaving and removes the pupil-facing editorial label', () => {
    const handoff = read('src/ui/StoryHandoff.ts');
    expect(handoff).toContain("root.once('destroy'");
    expect(handoff).toContain('timer.remove(false)');
    expect(handoff).toContain('sequence.destroy()');
    expect(read('src/scenes/MonitoringMethodPrototypeScene.ts')).not.toContain(
      "i18n.t('prototype.threeSteps')",
    );
  });
});
