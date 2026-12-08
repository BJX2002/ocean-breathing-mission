import { readFileSync } from 'node:fs';
import en from '../src/i18n/en.json';
import zhHant from '../src/i18n/zh-Hant.json';

function section(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  expect(from).toBeGreaterThanOrEqual(0);
  expect(to).toBeGreaterThan(from);
  return source.slice(from, to);
}

describe('teaching-flow copy', () => {
  it('keeps English and Traditional Chinese translation keys in parity', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(zhHant).sort());
  });

  it('does not ship raw translation-key placeholders as visible copy', () => {
    const rawKey = /^[a-z][a-z0-9-]*(?:\.[a-zA-Z0-9-]+)+$/;
    for (const table of [en, zhHant]) {
      for (const [key, value] of Object.entries(table)) {
        expect(value, key).not.toMatch(rawKey);
      }
    }
  });

  it('provides explicit question, options, A and B formatting for every Chapter 1 MC screen', () => {
    const root = process.cwd();
    const source = readFileSync(`${root}/src/scenes/DiveScene.ts`, 'utf8');
    const screens = [
      section(source, 'private showPastPresentComparison(): void', 'private createTodayPhotoCard('),
      section(source, 'private showChapter1Recap(): void', 'showDoQuestion(): void'),
    ];
    for (const screen of screens) {
      expect(screen).toContain("i18n.t('common.questionLabel')");
      expect(screen).toContain("i18n.t('common.optionsLabel')");
      expect(screen).toMatch(/=== 0 \? 'A' : 'B'/);
    }
  });

  it('introduces the abbreviation only with its full scientific term', () => {
    expect(zhHant['report.doBridgeTitle']).toContain('溶解氧（Dissolved Oxygen, DO）');
    expect(en['report.doBridgeTitle']).toBe('Dissolved Oxygen (DO)');
  });

  it('keeps the persistent dive hint focused on movement', () => {
    for (const copy of [en['dive.controlsPersistent'], zhHant['dive.controlsPersistent']]) {
      expect(copy).not.toMatch(/\bE\b|SPACE/);
    }
  });

  it('records representative organisms with each retained station photo', () => {
    expect(zhHant['dive.viewfinderMissionStation']).toContain('觀測點');
    expect(zhHant['dive.viewfinderMissionStation']).not.toContain('生物');
    expect(zhHant['dive.viewfinderStationSavedWithSubject']).toContain('{species}');
    expect(zhHant['dive.viewfinderStationSavedWithSubject']).toContain('也記錄');
    expect(en['dive.viewfinderMissionStation']).toContain('observation point');
    expect(en['dive.viewfinderStationSavedWithSubject']).toContain('{species}');
  });

  it('uses a cautious causal chain from falling DO to a hypoxic dead zone', () => {
    expect(zhHant['report.doBridgeConsequence']).toContain('DO 持續下降');
    expect(zhHant['report.doBridgeConsequence']).toContain('可能離開');
    expect(zhHant['report.doBridgeConsequence']).toContain('嚴重且持續低氧');
    expect(zhHant['report.doBridgeConsequence']).toContain('可能死亡');
    expect(zhHant['report.doBridgeConsequence']).toContain('死亡區');
    expect(en['report.doBridgeConsequence']).toMatch(/may leave.*may die.*dead zone/i);
  });

  it('keeps Traditional Chinese control labels free of English action words', () => {
    expect(zhHant['dive.guidanceActionOpenViewfinder']).toBe('打開取景器');
    expect(zhHant['dive.guidanceActionPhotograph']).toBe('拍照');
    expect(zhHant['dive.viewfinderAimControl']).not.toMatch(/AIM|MOVE/i);
    expect(zhHant['dive.viewfinderShutterControl']).not.toMatch(/TAKE|PHOTO/i);
    expect(zhHant['dive.viewfinderExitControl']).not.toMatch(/EXIT/i);
  });

  it('gives an explicit retry action after a wrong recap answer', () => {
    expect(zhHant['report.recapTryAgain']).toContain('再選一次');
    expect(en['report.recapTryAgain']).toContain('Choose again');
  });

  it('keeps the visible Chapter 1 recap focused on evidence and DO', () => {
    const source = readFileSync(`${process.cwd()}/src/scenes/DiveScene.ts`, 'utf8');
    const recap = section(source, 'private showChapter1Recap(): void', 'showDoQuestion(): void');
    expect(recap).not.toContain("question: 'report.recap.q4'");
    expect(zhHant['report.doQuestionObserve']).not.toContain('食物鏈');
    expect(en['report.doQuestionObserve']).not.toContain('food chain');
  });

  it('defines DO before the Chapter 2 first action', () => {
    expect(zhHant['lab.introBody']).toMatch(/DO.*氧氣/);
    expect(en['lab.introBody']).toMatch(/DO.*oxygen/i);
    expect(zhHant['lab.introStart']).toContain('開始實驗');
    expect(en['lab.introStart']).toContain('start the experiment');
  });

  it('auto-plays the DO bridge once without blocking progress and offers replay', () => {
    const source = readFileSync(`${process.cwd()}/src/scenes/DiveScene.ts`, 'utf8');
    const bridge = section(source, 'private showDoBridge(): void', 'private enterChapter2(): void');

    expect(bridge).toContain("i18n.t('report.doBridgeVoiceReplay')");
    expect(bridge).toContain('if (!this.doBridgeNarrationPlayed)');
    expect(bridge).toContain("this.playNarrationCue('report-do-bridge'");
    expect(bridge).toContain('narrationService.isPlaying()');
    expect(bridge).toContain('playRequiredNarration(true);');
    expect(bridge).not.toContain('button.setEnabled(this.doBridgeNarrationCompleted);');
    expect(bridge).toContain('voiceButton.onPress(() => playRequiredNarration(false));');
    expect(bridge).not.toContain('SpeechSynthesisUtterance');
  });

  it('makes the historical-photo hotspot action explicit', () => {
    expect(zhHant['opening.photoHotspotHint']).toMatch(/點擊.*黃色光圈/);
    expect(en['opening.photoHotspotHint']).toMatch(/select.*yellow ring/i);
  });

  it('hides the completed evidence room while the DO explanation is open', () => {
    const source = readFileSync(`${process.cwd()}/src/scenes/DiveScene.ts`, 'utf8');
    const bridge = section(source, 'private showDoBridge(): void', 'private enterChapter2(): void');
    expect(bridge).toContain('this.setReportOverlayVisible(false)');
    expect(bridge).toContain('this.setReportOverlayVisible(true)');
    expect(bridge).toContain('createNarrationTextSequence(');
  });
});
