import { readFileSync } from 'node:fs';

describe('visual QA screen routing', () => {
  const openingSource = readFileSync(`${process.cwd()}/src/scenes/OpeningScene.ts`, 'utf8');

  it('routes Dive debug screens past the opening sequence', () => {
    for (const screen of [
      'dive',
      'briefing',
      'recap',
      'report',
      'do',
      'viewfinder1',
      'viewfinder2',
    ]) {
      expect(openingSource).toContain(`'${screen}'`);
    }
    expect(openingSource).toContain('this.scene.start(SceneKeys.Dive)');
    const diveSource = readFileSync(`${process.cwd()}/src/scenes/DiveScene.ts`, 'utf8');
    expect(diveSource).toContain('/^viewfinder([12])$/');
    expect(openingSource).not.toContain("'viewfinder3'");
    expect(openingSource).not.toContain("'food-chain'");
    expect(openingSource).toContain("requestedScreen === 'do-cause'");
    expect(openingSource).not.toContain("'fish-oxygen'");
  });

  it('routes Chapter 2 debug screens directly from the menu', () => {
    const menuSource = readFileSync(`${process.cwd()}/src/scenes/MenuScene.ts`, 'utf8');
    for (const screen of [
      'lab-intro',
      'evidence',
      'experiment',
      'unlock',
      'comparison',
      'deployment',
      'deployment-result',
      'deployment-result-vessel',
      'deployment-result-fixed',
      'deployment-result-success',
      'summary',
      'quiz',
      'quiz-sensor',
      'ending',
    ]) {
      expect(menuSource).toContain(`'${screen}'`);
    }
    expect(menuSource).toContain('this.scene.start(SceneKeys.Chapter2Lab);');
  });

  it('routes the isolated monitoring-method animation prototype', () => {
    const menuSource = readFileSync(`${process.cwd()}/src/scenes/MenuScene.ts`, 'utf8');
    const configSource = readFileSync(`${process.cwd()}/src/config/gameConfig.ts`, 'utf8');
    expect(menuSource).toContain("requestedScreen === 'method-animation'");
    expect(menuSource).toContain('this.scene.start(SceneKeys.MonitoringMethodPrototype);');
    expect(configSource).toContain('MonitoringMethodPrototypeScene');
  });
});
