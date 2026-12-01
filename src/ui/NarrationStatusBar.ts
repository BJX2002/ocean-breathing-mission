import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, Palette } from '../config/constants';
import { i18n } from '../i18n/LocaleService';
import { narrationService } from '../services/NarrationService';
import { TwoTapNarrationSkipGate } from './TwoTapNarrationSkipGate';

/**
 * Small persistent playback strip. A single tap only arms the skip action;
 * a second tap within two seconds completes the current narrated page.
 */
export class NarrationStatusBar {
  private readonly root: Phaser.GameObjects.Container;
  private readonly label: Phaser.GameObjects.Text;
  private readonly gate = new TwoTapNarrationSkipGate();
  private restoreTimer: Phaser.Time.TimerEvent | null = null;
  private ignoreTapsUntil = Number.POSITIVE_INFINITY;
  private readonly unsubscribePlayback: () => void;

  constructor(private readonly scene: Phaser.Scene) {
    const panel = scene.add
      .rectangle(0, 0, 520, 44, 0x041923, 0.94)
      .setStrokeStyle(1, Palette.gold, 0.72);
    this.label = scene.add
      .text(0, 0, i18n.t('narration.statusPlaying'), {
        fontFamily: 'sans-serif',
        fontSize: '20px',
        color: '#fff3a8',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5);
    this.root = scene.add
      .container(GAME_WIDTH / 2, GAME_HEIGHT - 26, [panel, this.label])
      .setDepth(10000)
      .setScrollFactor(0)
      .setVisible(false);

    this.unsubscribePlayback = narrationService.onPlaybackChange((playing) => {
      this.resetTapState();
      this.root.setVisible(playing);
      if (playing) this.ignoreTapsUntil = this.scene.time.now + 250;
    });
    panel.setInteractive({ useHandCursor: true });
    panel.on(Phaser.Input.Events.POINTER_UP, this.onPointerUp, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  private readonly onPointerUp = (): void => {
    if (!narrationService.isPlaying() || this.scene.time.now < this.ignoreTapsUntil) return;
    if (this.gate.tap(this.scene.time.now) === 'skip') {
      this.resetTapState();
      narrationService.skip();
      return;
    }
    this.label.setText(i18n.t('narration.statusTapAgain'));
    this.restoreTimer?.remove(false);
    this.restoreTimer = this.scene.time.delayedCall(2000, () => {
      this.gate.reset();
      this.label.setText(i18n.t('narration.statusPlaying'));
      this.restoreTimer = null;
    });
  };

  private resetTapState(): void {
    this.gate.reset();
    this.restoreTimer?.remove(false);
    this.restoreTimer = null;
    this.label.setText(i18n.t('narration.statusPlaying'));
  }

  destroy(): void {
    this.unsubscribePlayback();
    this.restoreTimer?.remove(false);
    this.root.destroy(true);
  }
}

export function createNarrationStatusBar(scene: Phaser.Scene): NarrationStatusBar {
  return new NarrationStatusBar(scene);
}
