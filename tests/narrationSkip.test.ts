import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TwoTapNarrationSkipGate } from '../src/ui/TwoTapNarrationSkipGate';

describe('two-tap narration skipping', () => {
  it('requires two taps within two seconds', () => {
    const gate = new TwoTapNarrationSkipGate();
    expect(gate.tap(1000)).toBe('armed');
    expect(gate.tap(2999)).toBe('skip');
  });

  it('treats a late second tap as a new first tap', () => {
    const gate = new TwoTapNarrationSkipGate();
    expect(gate.tap(1000)).toBe('armed');
    expect(gate.tap(3001)).toBe('armed');
    expect(gate.tap(4000)).toBe('skip');
  });

  it('can be reset when playback changes or replay starts', () => {
    const gate = new TwoTapNarrationSkipGate();
    expect(gate.tap(1000)).toBe('armed');
    gate.reset();
    expect(gate.tap(1100)).toBe('armed');
  });

  it('shows the required status copy only during playback and skips the current group', () => {
    const status = readFileSync(`${process.cwd()}/src/ui/NarrationStatusBar.ts`, 'utf8');
    const service = readFileSync(`${process.cwd()}/src/services/NarrationService.ts`, 'utf8');
    const lab = readFileSync(`${process.cwd()}/src/scenes/Chapter2LabScene.ts`, 'utf8');
    const zh = JSON.parse(
      readFileSync(`${process.cwd()}/src/i18n/zh-Hant.json`, 'utf8'),
    ) as Record<string, string>;

    expect(zh['narration.statusPlaying']).toBe('正在語音朗讀中…');
    expect(zh['narration.statusTapAgain']).toBe('再點一次跳過本頁語音');
    expect(status).toContain('this.root.setVisible(playing)');
    expect(status).toContain('narrationService.skip()');
    expect(status).toContain('panel.on(Phaser.Input.Events.POINTER_UP');
    expect(status).not.toContain('scene.input.on(Phaser.Input.Events.POINTER_UP');
    expect(service).toContain('callbacks.onSkip ?? callbacks.onComplete ?? null');
    expect(lab).toContain('onSkip: completeComparison');
    expect(lab).toContain('onSkip: completeSummary');
    expect(lab).toContain('onSkip: finishNarrationGroup');
  });
});
