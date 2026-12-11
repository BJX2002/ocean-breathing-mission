import Phaser from 'phaser';
import context from '../data/globalOxygenContext.json';
import { i18n } from '../i18n/LocaleService';
import { narrationService } from '../services/NarrationService';
import { ResearchButton } from './ResearchUi';
import { createNarrationTextSequence } from './NarrationHighlight';

/** Historical global scale, illustrated with reference-sized football pitches. */
export function createGlobalOxygenStory(
  scene: Phaser.Scene,
  onContinue: () => void,
): Phaser.GameObjects.Container {
  const root = scene.add.container(0, 0).setDepth(100);
  root.add(scene.add.rectangle(960, 540, 1920, 1080, 0x041b2b).setInteractive());
  const text = (x: number, y: number, key: string, size: number, color = '#e7fbff') =>
    scene.add
      .text(
        x,
        y,
        i18n
          .t(key)
          .replace('{year}', String(context.studyYear))
          .replace('{millions}', String(context.roundedPitchMillions)),
        {
          fontFamily: 'sans-serif',
          fontSize: `${size}px`,
          color,
          align: 'center',
          wordWrap: { width: 1460, useAdvancedWrap: true },
        },
      )
      .setOrigin(0.5);
  root.add(text(960, 115, 'globalOxygen.title', 48));
  const ocean = scene.add.container(960, 480);
  const pitches: Phaser.GameObjects.Container[] = [];
  for (let index = 0; index < 32; index += 1) {
    const x = ((index % 8) - 3.5) * 165;
    const y = (Math.floor(index / 8) - 1.5) * 95;
    const pitch = scene.add.container(x, y);
    const lines = scene.add.graphics();
    lines.fillStyle(0x17695f).fillRect(-72, -40, 144, 80);
    lines.lineStyle(2, 0xc5f5d4).strokeRect(-72, -40, 144, 80);
    lines.lineBetween(0, -40, 0, 40);
    lines.strokeCircle(0, 0, 16);
    pitch.add(lines);
    pitches.push(pitch);
    ocean.add(pitch);
  }
  root.add(ocean);
  const scaleLabel = text(960, 715, 'globalOxygen.scale', 35, '#ffe0a0');
  root.add(scaleLabel);
  const captions = [1, 2, 3].map((index) => text(960, 790, `globalOxygen.step${index}`, 30));
  root.add(captions);
  root.add(text(960, 865, 'globalOxygen.note', 20, '#abcbd3'));
  const next = new ResearchButton(scene, 1200, 960, 480, 72, i18n.t('globalOxygen.continue'), {
    tone: 'primary',
    fontSize: 26,
  });
  const replay = new ResearchButton(scene, 660, 960, 420, 72, i18n.t('globalOxygen.replay'), {
    fontSize: 25,
  });
  root.add([next.root, replay.root]);
  const sequence = createNarrationTextSequence(
    scene,
    captions.map((caption) => [caption]),
    {
      depth: 101,
      paddingX: 12,
      paddingY: 8,
    },
  );
  let tween: Phaser.Tweens.Tween | null = null;
  let animationDone = false;
  let narrationDone = false;
  let continued = false;
  const unlock = () => next.setEnabled(animationDone && narrationDone);
  const frame = { progress: 0 };
  const paint = () => {
    const p = frame.progress;
    pitches.forEach((pitch, index) => {
      pitch.setAlpha(p * pitches.length >= index ? 1 : 0.12);
      pitch.setScale(p * pitches.length >= index ? 1 : 0.85);
    });
    scaleLabel.setAlpha(Math.min(1, p * 3));
    const total = captions.reduce((sum, caption) => sum + caption.text.trim().length, 0);
    let cumulative = 0;
    let active = captions.length - 1;
    for (let index = 0; index < captions.length; index += 1) {
      cumulative += captions[index]!.text.trim().length;
      if (p * total < cumulative) {
        active = index;
        break;
      }
    }
    captions.forEach((caption, index) => caption.setVisible(index === active));
  };
  const play = () => {
    narrationService.stop();
    tween?.stop();
    animationDone = false;
    narrationDone = false;
    frame.progress = 0;
    paint();
    unlock();
    tween = scene.tweens.add({
      targets: frame,
      progress: 1,
      duration: 3500,
      onUpdate: paint,
      onComplete: () => {
        animationDone = true;
        unlock();
      },
    });
    const finish = () => {
      narrationDone = true;
      sequence.stop(true);
      unlock();
    };
    const accepted = narrationService.play('opening-global-oxygen', {
      onProgress: (progress) => {
        // Match the visible caption to the spoken sentence during narration.
        tween?.pause();
        frame.progress = progress;
        paint();
        sequence.setProgress(progress);
      },
      onStart: () => sequence.start(),
      onComplete: () => {
        frame.progress = 1;
        paint();
        animationDone = true;
        finish();
      },
      onError: () => {
        tween?.resume();
        finish();
      },
      onSkip: () => {
        tween?.stop();
        frame.progress = 1;
        paint();
        animationDone = true;
        finish();
      },
      onStop: () => sequence.stop(true),
    });
    if (!accepted) finish();
  };
  next.onPress(() => {
    if (continued || !animationDone || !narrationDone) return;
    continued = true;
    onContinue();
  });
  replay.onPress(play);
  root.once('destroy', () => {
    tween?.stop();
    narrationService.stop();
    sequence.destroy();
  });
  play();
  return root;
}
