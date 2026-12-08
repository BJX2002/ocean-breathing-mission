import Phaser from 'phaser';
import { i18n } from '../i18n/LocaleService';
import { narrationService } from '../services/NarrationService';
import { ResearchButton } from './ResearchUi';
import { createNarrationTextSequence } from './NarrationHighlight';

/** Illustrative story, never a biological rule driven by a single DO reading. */
export function createDeadZoneStory(
  scene: Phaser.Scene,
  onContinue: () => void,
): Phaser.GameObjects.Container {
  const root = scene.add.container(0, 0).setDepth(100);
  root.add(scene.add.rectangle(960, 540, 1920, 1080, 0x041b2b).setInteractive());
  const text = (x: number, y: number, key: string, size: number, color = '#e7fbff') =>
    scene.add
      .text(x, y, i18n.t(key), {
        fontFamily: 'sans-serif',
        fontSize: `${size}px`,
        color,
        align: 'center',
        wordWrap: { width: 1460, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
  root.add(text(960, 115, 'deadZone.title', 48));
  const ocean = scene.add.container(960, 480);
  ocean.add(scene.add.rectangle(0, 0, 1480, 460, 0x12556c));
  ocean.add(scene.add.ellipse(0, 210, 1480, 90, 0x365c55));
  const affected = scene.add.ellipse(0, 60, 1000, 300, 0xa76e3d, 0.05);
  ocean.add(affected);
  const fish = scene.add.container(-180, -30);
  for (let index = 0; index < 5; index += 1) {
    const x = (index % 3) * 110;
    const y = Math.floor(index / 3) * 90 - 70;
    fish.add(scene.add.ellipse(x, y, 70, 32, 0x79e0e1));
    fish.add(scene.add.triangle(x - 43, y, 0, 0, 0, 34, 28, 17, 0x79e0e1));
    fish.add(scene.add.circle(x + 20, y - 4, 3, 0x062838));
  }
  const benthic = scene.add.container(-200, 185);
  for (let index = 0; index < 4; index += 1) {
    benthic.add(scene.add.ellipse(index * 130, 0, 65, 24, 0xe5bc86));
  }
  const label = text(0, 65, 'opening.doCauseZone', 36, '#ffe0a0').setAlpha(0);
  ocean.add([fish, benthic, label]);
  root.add(ocean);
  const captions = [1, 2, 3].map((index) => text(960, 790, `deadZone.step${index}`, 30));
  root.add(captions);
  root.add(text(960, 865, 'deadZone.note', 20, '#abcbd3'));
  const next = new ResearchButton(scene, 1200, 960, 480, 72, i18n.t('opening.doCauseContinue'), {
    tone: 'primary',
    fontSize: 26,
  });
  const replay = new ResearchButton(scene, 660, 960, 420, 72, i18n.t('deadZone.replay'), {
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
    ocean.setScale(1 - p * 0.08);
    affected.setAlpha(0.05 + p * 0.35);
    fish.x = Phaser.Math.Linear(-180, 570, Phaser.Math.Clamp((p - 0.12) / 0.6, 0, 1));
    fish.setAlpha(1 - Phaser.Math.Clamp((p - 0.5) / 0.35, 0, 1));
    benthic.setAlpha(1 - Math.max(0, p - 0.45) * 0.9);
    label.setAlpha(Phaser.Math.Clamp((p - 0.65) / 0.25, 0, 1));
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
      duration: 12000,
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
    const accepted = narrationService.play('opening-dead-zone', {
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
