import Phaser from 'phaser';
import { Palette } from '../config/constants';
import { i18n } from '../i18n/LocaleService';
import { narrationService, type NarrationCueId } from '../services/NarrationService';
import { createNarrationTextSequence } from './NarrationHighlight';
import { createResearchSurface, ResearchButton } from './ResearchUi';

/** A short, replayable assignment between story and hands-on investigation. */
export function createStoryHandoff(
  scene: Phaser.Scene,
  prefix: string,
  cue: NarrationCueId,
  onContinue: () => void,
  illustrateMonitoring = false,
): Phaser.GameObjects.Container {
  const depth = illustrateMonitoring ? 4000 : 100;
  const root = scene.add.container(0, 0).setDepth(depth);
  root.add(scene.add.rectangle(960, 540, 1920, 1080, 0x041722, 0.98));
  const title = scene.add
    .text(960, 180, i18n.t(`${prefix}.title`), {
      fontFamily: 'sans-serif',
      fontSize: '46px',
      color: Palette.textLight,
      fontStyle: 'bold',
      align: 'center',
      wordWrap: { width: 1500, useAdvancedWrap: true },
    })
    .setOrigin(0.5);
  const body = scene.add
    .text(960, 290, i18n.t(`${prefix}.body`), {
      fontFamily: 'sans-serif',
      fontSize: '28px',
      color: Palette.textLight,
      align: 'center',
      wordWrap: { width: 1450, useAdvancedWrap: true },
    })
    .setOrigin(0.5);
  root.add([title, body]);
  const targets = [body];
  for (let index = 0; index < 3; index += 1) {
    const x = 470 + index * 490;
    const card = scene.add.container(0, 0).setAlpha(0);
    card.add(createResearchSurface(scene, x, 560, 420, 300, { border: Palette.accent }));
    card.add(
      scene.add
        .text(x, illustrateMonitoring ? 405 : 465, `0${index + 1}`, {
          fontFamily: 'monospace',
          fontSize: '42px',
          color: '#f0c95a',
        })
        .setOrigin(0.5),
    );
    const text = scene.add
      .text(x, illustrateMonitoring ? 635 : 580, i18n.t(`${prefix}.step${index + 1}`), {
        fontFamily: 'sans-serif',
        fontSize: '28px',
        color: Palette.textLight,
        align: 'center',
        lineSpacing: 12,
        wordWrap: { width: 350, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    card.add(text);
    if (illustrateMonitoring) {
      const art = scene.add.container(x, 500);
      const graphic = scene.add.graphics();
      graphic.lineStyle(3, 0x8de5df, 1);
      if (index === 0) {
        graphic.strokeRoundedRect(-70, -45, 140, 90, 8);
        graphic.strokeCircle(0, 0, 24);
        const flash = scene.add.rectangle(0, 0, 130, 80, 0xffffff, 0);
        art.add(flash);
        scene.tweens.add({
          targets: flash,
          alpha: 0.5,
          duration: 250,
          yoyo: true,
          repeat: -1,
          repeatDelay: 1500,
        });
      } else if (index === 1) {
        graphic.strokeCircle(0, 0, 48);
        graphic.lineBetween(0, 0, 0, -30);
        const hand = scene.add.rectangle(0, 0, 35, 4, 0xf0c95a).setOrigin(0, 0.5);
        art.add(hand);
        scene.tweens.add({ targets: hand, angle: 360, duration: 5000, repeat: -1 });
      } else {
        for (let n = 0; n < 3; n += 1) {
          const px = (n - 1) * 85;
          const py = n === 1 ? 30 : -15;
          graphic.strokeRoundedRect(px - 14, py - 25, 28, 50, 4);
          graphic.lineBetween(px, py, 0, -60);
          const signal = scene.add.circle(px, py, 5, 0xf0c95a);
          art.add(signal);
          scene.tweens.add({
            targets: signal,
            x: 0,
            y: -60,
            alpha: 0.2,
            duration: 1300,
            delay: n * 300,
            repeat: -1,
          });
        }
      }
      art.add(graphic);
      card.add(art);
      art.once('destroy', () => {
        art.list.forEach((child) => scene.tweens.killTweensOf(child));
      });
    }
    root.add(card);
    targets.push(text);
    scene.tweens.add({ targets: card, alpha: 1, duration: 450, delay: index * 400 });
  }
  if (illustrateMonitoring) {
    const note = scene.add
      .text(960, 985, i18n.t(`${prefix}.note`), {
        fontFamily: 'sans-serif',
        fontSize: '22px',
        color: '#b9d4d8',
        align: 'center',
        wordWrap: { width: 1450, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    root.add(note);
    targets.push(note);
  }
  const sequence = createNarrationTextSequence(
    scene,
    targets.map((text) => [text]),
    { depth: depth + 1 },
  );
  const next = new ResearchButton(scene, 1230, 880, 500, 76, i18n.t(`${prefix}.action`), {
    tone: 'primary',
    glowTone: 'gold',
    fontSize: 27,
  });
  const replay = new ResearchButton(scene, 610, 880, 380, 76, i18n.t('handoff.replay'), {
    tone: 'secondary',
    fontSize: 24,
  });
  const play = (): void => {
    narrationService.play(cue, {
      onStart: () => sequence.start(),
      onProgress: (p) => sequence.setProgress(p),
      onComplete: () => sequence.stop(),
      onSkip: () => sequence.stop(),
      onStop: () => sequence.stop(),
      onError: () => sequence.stop(),
    });
  };
  replay.onPress(play);
  next.onPress(() => {
    root.destroy();
    onContinue();
  });
  root.add([next.root, replay.root]);
  const timer = scene.time.delayedCall(600, play);
  root.once('destroy', () => {
    timer.remove(false);
    narrationService.stop();
    sequence.destroy();
  });
  return root;
}
