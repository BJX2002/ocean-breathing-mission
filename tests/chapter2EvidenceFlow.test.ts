import { readFileSync } from 'node:fs';
describe('Chapter 2 without evidence matching', () => {
  const source = readFileSync('src/scenes/Chapter2LabScene.ts', 'utf8');
  it('removes the page, zone, narration and completion lock', () => {
    for (const retired of [
      'showEvidenceModal',
      'evidenceReviewed',
      "['evidence',",
      "'lab-evidence-guide'",
      "'lab.introStepEvidence'",
    ])
      expect(source).not.toContain(retired);
    expect(source).toContain('${completed} / 2');
  });
  it('retains product handoff before the sensing-film experiment', () => {
    const handoff = source.slice(
      source.indexOf('private showProductHandoff'),
      source.indexOf('private showLabIntro'),
    );
    expect(handoff).toContain("createStoryHandoff(this, 'handoff.product'");
    expect(handoff).toContain('this.showExperimentModal();');
    const intro = source.slice(
      source.indexOf('private showLabIntro'),
      source.indexOf('private showExperimentModal'),
    );
    expect(intro).toContain('this.showProductHandoff();');
  });
});
