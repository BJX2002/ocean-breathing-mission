import Phaser from 'phaser';
import { i18n } from '../i18n/LocaleService';
import { getOpeningVideoFile } from '../scenes/OpeningModel';
import { experiencePreferences } from '../state/ExperiencePreferences';
import { ResearchButton } from './ResearchUi';

/** One approved film, with a user-gesture play control and a static-story fallback. */
export function createOpeningFilm(
  scene: Phaser.Scene,
  onComplete: () => void,
  onFallback: () => void,
): Phaser.GameObjects.Container {
  const root = scene.add.container(0, 0);
  root.add(scene.add.rectangle(960, 540, 1920, 1080, 0x020a12));
  const status = scene.add
    .text(960, 540, i18n.t('opening.videoLoading'), {
      fontFamily: 'sans-serif',
      fontSize: '28px',
      color: '#d9f3f5',
    })
    .setOrigin(0.5);
  const video = scene.add.video(960, 500);
  const play = new ResearchButton(scene, 960, 810, 340, 72, i18n.t('opening.videoPlay'), {
    tone: 'primary',
    fontSize: 26,
  });
  const skip = new ResearchButton(scene, 1650, 1008, 300, 64, i18n.t('opening.skip'));
  root.add([video, status, play.root, skip.root]);
  play.root.setVisible(false);
  let finished = false;
  let decoded = false;
  let locked = false;
  const finish = (fallback: boolean) => {
    if (finished) return;
    finished = true;
    video.stop();
    scene.time.delayedCall(0, () => {
      if (root.active) (fallback ? onFallback : onComplete)();
    });
  };
  const start = () => {
    if (finished) return;
    locked = false;
    status.setText(i18n.t('opening.videoLoading')).setVisible(!decoded);
    play.root.setVisible(false);
    video.setMute(false);
    video.play(false);
  };
  video.once('created', () => {
    decoded = true;
    video.setDisplaySize(1664, 936);
    status.setVisible(false);
    play.root.setVisible(false);
  });
  video.on('locked', () => {
    locked = true;
    status.setText(i18n.t('opening.videoTapToPlay')).setVisible(true);
    play.root.setVisible(true);
  });
  video.once('complete', () => finish(false));
  video.once('error', () => finish(true));
  play.onPress(start);
  skip.onPress(() => finish(false));
  const onEscape = () => finish(false);
  scene.input.keyboard?.on('keydown-ENTER', start);
  scene.input.keyboard?.on('keydown-SPACE', start);
  scene.input.keyboard?.on('keydown-ESC', onEscape);
  const timeout = scene.time.delayedCall(15000, () => {
    if (!decoded && !locked) finish(true);
  });
  root.once('destroy', () => {
    finished = true;
    timeout.remove(false);
    scene.input.keyboard?.off('keydown-ENTER', start);
    scene.input.keyboard?.off('keydown-SPACE', start);
    scene.input.keyboard?.off('keydown-ESC', onEscape);
    video.removeAllListeners();
    video.stop();
  });
  const url = new URL(
    getOpeningVideoFile('op01', experiencePreferences.getVoice()),
    document.baseURI,
  ).toString();
  // Preserve the approved voice timing; gameplay narration retains its separate speed setting.
  video.loadURL(url, false);
  start();
  return root;
}
