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
  it('starts at the sensor experiment without either introductory page', () => {
    expect(source).not.toContain('showLabIntro');
    expect(source).not.toContain('showProductHandoff');
    const create = source.slice(
      source.indexOf('  create(): void'),
      source.indexOf('private applyDebugScreenRequest'),
    );
    expect(create).toContain('this.showExperimentModal();');
    expect(source).toContain('.sprite(960, FLOOR_Y');
  });
});
