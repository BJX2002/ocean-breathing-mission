import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import context from '../src/data/globalOxygenContext.json';
import zh from '../src/i18n/zh-Hant.json';
const read = (path: string) => readFileSync(`${process.cwd()}/${path}`, 'utf8');
describe('Streamlined opening and evidence comparison', () => {
  it('opens with the approved film and keeps the research card as fallback', () => {
    const source = read('src/scenes/OpeningScene.ts');
    expect(source).toContain("'handoff.research'");
    expect(source).toContain("'opening-research-question'");
    expect(source).toContain('private renderDoCause()');
    expect(source).not.toContain('renderPhotoReview');
    expect(source).not.toContain('createDeadZoneStory');
    expect(source).toMatch(/createOpeningFilm\(\s*this,/);
    expect(source).toContain('createGlobalOxygenStory(this,');
  });
  it('keeps the historical area and football conversion traceable, not a live total', () => {
    expect(context.studyYear).toBe(2008);
    expect(context.historicalNotLive).toBe(true);
    expect(context.source).toContain('10.1126/science.1156401');
    const millions =
      context.affectedAreaKm2LowerBound / (context.pitchLengthM * context.pitchWidthM);
    expect(Math.round(millions)).toBe(context.roundedPitchMillions);
    expect(zh['globalOxygen.note']).toContain('2008');
    expect(zh['globalOxygen.note']).toContain('105');
    expect(zh['globalOxygen.note']).toContain('68');
  });
  it('requires both pairs and returns from the first recap to the comparison', () => {
    const source = read('src/scenes/DiveScene.ts');
    expect(source).toContain('viewedStations.size < 2 || answered');
    expect(source).toContain('if (index === 0) this.showPastPresentComparison();');
    expect(source).toContain('const gallerySubtitle = add(');
    expect(source).toMatch(/\[gallerySubtitle, questionText, \.\.\.choiceButtons/);
  });
  it('follows two scale facts with a short invitation to help investigate', () => {
    const source = read('src/ui/GlobalOxygenStory.ts');
    expect(source).toContain('[1, 2, 3].map');
    expect(zh['globalOxygen.step1']).toContain('24.5');
    expect(zh['globalOxygen.step2']).toContain('3,400');
    const cues = JSON.parse(read('src/data/narrationCues.json'));
    expect(cues['opening-global-oxygen'].pth.length).toBeLessThan(120);
    expect(zh['globalOxygen.step3']).toContain('加入調查隊');
  });
  it('uses written UI captions independently of spoken-language transcripts', () => {
    const source = read('src/scenes/MonitoringMethodPrototypeScene.ts');
    expect(source).toContain('i18n.t(`narrationCaption.${cue}`)');
    expect(source).not.toContain('narrationService.getTranscript(cue)');
  });
});
