import { readFileSync } from 'node:fs';

describe('Chapter 2 direct completion', () => {
  const source = readFileSync('src/scenes/Chapter2LabScene.ts', 'utf8');
  it('removes both final checks and the intermediate report', () => {
    for (const retired of [
      'showFinalQuiz',
      'showFinalQuizSensorQuestion',
      'showMissionCelebration',
      'finalQuizPassed',
      "i18n.t('certificate.report')",
    ])
      expect(source).not.toContain(retired);
  });
  it('keeps summary narration gated and awards the certificate afterwards', () => {
    const summary = source.slice(
      source.indexOf('private showLearningSummary'),
      source.indexOf('private showScientistCertificate'),
    );
    expect(summary).toContain('finishButton.setEnabled(false)');
    expect(summary).toContain('finishButton.onPress(() => this.showScientistCertificate())');
    expect(summary).toContain('onSkip: completeSummary');
    expect(summary).toContain('if (summaryFinished || this.modalRoot !== root) return');
    expect(summary).not.toContain('summaryVesselMini');
  });
});
