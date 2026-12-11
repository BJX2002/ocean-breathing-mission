import { EventEmitter } from 'node:events';
import { existsSync } from 'node:fs';
import type Phaser from 'phaser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {} }));
vi.mock('../src/ui/ResearchUi', () => ({
  ResearchButton: class {
    root = new Display();
    constructor(_scene: unknown, _x: number, _y: number, _w: number, _h: number, label: string) {
      buttons.set(label, this);
    }
    onPress(fn: () => void) {
      this.root.on('press', fn);
    }
  },
}));
vi.mock('../src/i18n/LocaleService', () => ({ i18n: { t: (key: string) => key } }));
import { createOpeningFilm } from '../src/ui/OpeningFilm';
import { getOpeningVideoFile } from '../src/scenes/OpeningModel';
import { experiencePreferences } from '../src/state/ExperiencePreferences';

class Display extends EventEmitter {
  active = true;
  visible = true;
  play = vi.fn();
  stop = vi.fn();
  loadURL = vi.fn();
  setMute = vi.fn();
  add() {
    return this;
  }
  setOrigin() {
    return this;
  }
  setDisplaySize() {
    return this;
  }
  setVisible(value: boolean) {
    this.visible = value;
    return this;
  }
  setText() {
    return this;
  }
}
const buttons = new Map<string, { root: Display }>();
function setup() {
  const video = new Display();
  const keyboard = new EventEmitter();
  const timers: Array<{ delay: number; fn: () => void; remove: ReturnType<typeof vi.fn> }> = [];
  const scene = {
    add: {
      container: () => new Display(),
      rectangle: () => new Display(),
      text: () => new Display(),
      video: () => video,
    },
    input: { keyboard },
    time: {
      delayedCall: (delay: number, fn: () => void) => {
        const timer = { delay, fn, remove: vi.fn() };
        timers.push(timer);
        return timer;
      },
    },
  } as unknown as Phaser.Scene;
  const complete = vi.fn();
  const fallback = vi.fn();
  const root = createOpeningFilm(scene, complete, fallback);
  const flush = () => timers.filter((timer) => timer.delay === 0).forEach((timer) => timer.fn());
  return { video, keyboard, timers, root, complete, fallback, flush };
}
beforeEach(() => buttons.clear());
describe('approved opening film', () => {
  it.each(['can', 'pth', 'eng'] as const)('loads only the selected %s film with audio', (voice) => {
    experiencePreferences.setVoice(voice);
    const { video } = setup();
    expect(video.loadURL).toHaveBeenCalledWith(
      expect.stringContaining(`/opening-do/OP-${voice}.mp4`),
      false,
    );
    expect(video.setMute).toHaveBeenCalledWith(false);
    expect(existsSync(`public/runtime-public/${getOpeningVideoFile('op01', voice)}`)).toBe(true);
  });
  it('advances once when skip and completion coincide', () => {
    const s = setup();
    buttons.get('opening.skip')!.root.emit('press');
    s.video.emit('complete');
    s.flush();
    expect(s.complete).toHaveBeenCalledTimes(1);
    expect(s.fallback).not.toHaveBeenCalled();
  });
  it('uses the research card on a media error', () => {
    const s = setup();
    s.video.emit('error');
    s.flush();
    expect(s.fallback).toHaveBeenCalledTimes(1);
    expect(s.complete).not.toHaveBeenCalled();
  });
  it('allows gesture playback when autoplay is blocked instead of silently skipping', () => {
    const s = setup();
    s.video.emit('locked');
    expect(buttons.get('opening.videoPlay')!.root.visible).toBe(true);
    s.timers.find((t) => t.delay === 15000)!.fn();
    s.flush();
    expect(s.fallback).not.toHaveBeenCalled();
    buttons.get('opening.videoPlay')!.root.emit('press');
    expect(s.video.play).toHaveBeenCalledTimes(2);
    s.video.emit('created');
    expect(buttons.get('opening.videoPlay')!.root.visible).toBe(false);
  });
  it('cleans up media, timeout and keyboard handlers when leaving', () => {
    const s = setup();
    s.root.emit('destroy');
    s.video.emit('complete');
    s.flush();
    expect(s.video.stop).toHaveBeenCalled();
    expect(s.keyboard.listenerCount('keydown-ESC')).toBe(0);
    expect(s.timers[0]!.remove).toHaveBeenCalled();
    expect(s.complete).not.toHaveBeenCalled();
  });
});
