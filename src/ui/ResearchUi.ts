import Phaser from 'phaser';
import { Palette } from '../config/constants';
import { narrationService } from '../services/NarrationService';

export type ResearchButtonTone = 'primary' | 'secondary' | 'locked' | 'danger';

export interface ResearchSurfaceOptions {
  readonly fill?: number;
  readonly fillAlpha?: number;
  readonly border?: number;
  readonly borderAlpha?: number;
  readonly radius?: number;
  readonly depth?: number;
  readonly shadow?: boolean;
  readonly goldRail?: boolean;
}

/**
 * Shared visual language for teaching panels: rounded navy surfaces, a quiet
 * shadow and one restrained gold rail. It intentionally avoids stacking
 * several equally bright cyan rectangles around the same content.
 */
export function createResearchSurface(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  options: ResearchSurfaceOptions = {},
): Phaser.GameObjects.Graphics {
  const radius = options.radius ?? 26;
  const left = x - width / 2;
  const top = y - height / 2;
  const graphics = scene.add.graphics().setDepth(options.depth ?? 0);

  if (options.shadow ?? true) {
    graphics.fillStyle(0x01060b, 0.38);
    graphics.fillRoundedRect(left + 12, top + 16, width, height, radius);
  }

  graphics.fillStyle(options.fill ?? Palette.modal, options.fillAlpha ?? 0.99);
  graphics.fillRoundedRect(left, top, width, height, radius);
  graphics.lineStyle(2, options.border ?? Palette.accentSoft, options.borderAlpha ?? 0.44);
  graphics.strokeRoundedRect(left, top, width, height, radius);

  if (options.goldRail ?? false) {
    graphics.fillStyle(Palette.gold, 0.95);
    graphics.fillRoundedRect(left + 34, top + 22, 92, 6, 3);
  }
  return graphics;
}

export interface ResearchButtonOptions {
  readonly tone?: ResearchButtonTone;
  /** Gold is used for the currently guided action; aqua preserves legacy screens. */
  readonly glowTone?: 'aqua' | 'gold' | 'none';
  readonly fontSize?: number;
  readonly lineSpacing?: number;
  readonly depth?: number;
  readonly radius?: number;
  readonly onPress?: () => void;
  /** Keep false for answers/navigation so students cannot skip active narration. */
  readonly allowDuringNarration?: boolean;
}

/** A reusable rounded button with hover/focus feedback and a stable hit area. */
export class ResearchButton {
  public readonly root: Phaser.GameObjects.Container;
  public readonly label: Phaser.GameObjects.Text;

  private readonly glow: Phaser.GameObjects.Graphics;
  private readonly background: Phaser.GameObjects.Graphics;
  private readonly hitArea: Phaser.GameObjects.Rectangle;
  private pulseTween: Phaser.Tweens.Tween | null = null;
  private enabled = true;
  private narrationPlaying = false;
  private unsubscribePlayback: (() => void) | null = null;
  private tone: ResearchButtonTone;

  constructor(
    private readonly scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly width: number,
    private readonly height: number,
    text: string,
    private readonly options: ResearchButtonOptions = {},
  ) {
    this.tone = options.tone ?? 'secondary';
    this.root = scene.add
      .container(x, y)
      .setDepth(options.depth ?? 0)
      .setSize(width, height);
    this.glow = scene.add.graphics().setAlpha(0);
    this.background = scene.add.graphics();
    this.label = scene.add
      .text(0, 0, text, {
        fontFamily: 'sans-serif',
        fontSize: `${options.fontSize ?? 23}px`,
        color: Palette.textLight,
        fontStyle: 'bold',
        align: 'center',
        lineSpacing: options.lineSpacing ?? 0,
        wordWrap: { width: width - 40, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    this.hitArea = scene.add
      .rectangle(0, 0, width, height, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true });
    this.root.add([this.glow, this.background, this.label, this.hitArea]);
    this.unsubscribePlayback = narrationService.onPlaybackChange((playing) => {
      this.narrationPlaying = playing;
      this.syncEnabledState();
    });
    this.root.once(Phaser.GameObjects.Events.DESTROY, () => {
      this.unsubscribePlayback?.();
      this.unsubscribePlayback = null;
    });

    this.hitArea.on(Phaser.Input.Events.POINTER_OVER, () => {
      if (!this.isEffectivelyEnabled()) return;
      this.paint(true);
      this.setVisualScale(1.018);
    });
    this.hitArea.on(Phaser.Input.Events.POINTER_OUT, () => {
      this.paint(false);
      this.setVisualScale(1);
    });
    this.hitArea.on(Phaser.Input.Events.POINTER_DOWN, () => {
      if (this.isEffectivelyEnabled()) this.setVisualScale(0.985);
    });
    this.hitArea.on(Phaser.Input.Events.POINTER_UP, () => {
      if (!this.isEffectivelyEnabled()) return;
      this.setVisualScale(1.018);
      options.onPress?.();
    });
  }

  public setText(text: string): this {
    this.label.setText(text);
    return this;
  }

  /** Keep the full hit rectangle stable while the visible button responds. */
  private setVisualScale(scale: number): void {
    this.background.setScale(scale);
    this.label.setScale(scale);
  }

  public setTone(tone: ResearchButtonTone): this {
    this.tone = tone;
    this.paint(false);
    this.updatePulse();
    return this;
  }

  public setEnabled(enabled: boolean): this {
    this.enabled = enabled;
    this.syncEnabledState();
    return this;
  }

  public onPress(callback: () => void): this {
    this.hitArea.on(Phaser.Input.Events.POINTER_UP, () => {
      if (this.isEffectivelyEnabled()) callback();
    });
    return this;
  }

  private paint(hovered: boolean): void {
    const radius = this.options.radius ?? 14;
    const fillByTone: Readonly<Record<ResearchButtonTone, number>> = {
      primary: Palette.accentDark,
      secondary: Palette.card,
      locked: 0x2a424a,
      danger: 0x754039,
    };
    const borderByTone: Readonly<Record<ResearchButtonTone, number>> = {
      primary: Palette.accentSoft,
      secondary: 0x6bbdc1,
      locked: 0x66808a,
      danger: 0xe4a294,
    };
    this.background.clear();
    this.background.fillStyle(0x01060b, 0.28);
    this.background.fillRoundedRect(
      -this.width / 2 + 4,
      -this.height / 2 + 7,
      this.width,
      this.height,
      radius,
    );
    this.background.fillStyle(fillByTone[this.tone], hovered ? 1 : 0.96);
    this.background.fillRoundedRect(
      -this.width / 2,
      -this.height / 2,
      this.width,
      this.height,
      radius,
    );
    this.background.lineStyle(2, borderByTone[this.tone], hovered ? 0.95 : 0.58);
    this.background.strokeRoundedRect(
      -this.width / 2,
      -this.height / 2,
      this.width,
      this.height,
      radius,
    );

    this.glow.clear();
    const glowTone = this.options.glowTone ?? 'gold';
    if (this.tone === 'primary' && this.isEffectivelyEnabled() && glowTone !== 'none') {
      const glowColor = glowTone === 'gold' ? Palette.gold : 0xa4fff5;
      // A wide translucent rail plus a crisp inner rail produces a soft glow
      // without a post-processing filter (more reliable on iPad Safari).
      this.glow.lineStyle(11, glowColor, glowTone === 'gold' ? 0.16 : 0.12);
      this.glow.strokeRoundedRect(
        -this.width / 2 - 8,
        -this.height / 2 - 8,
        this.width + 16,
        this.height + 16,
        radius + 7,
      );
      this.glow.lineStyle(4, glowColor, glowTone === 'gold' ? 0.86 : 0.72);
      this.glow.strokeRoundedRect(
        -this.width / 2 - 5,
        -this.height / 2 - 5,
        this.width + 10,
        this.height + 10,
        radius + 4,
      );
    }
  }

  /** Primary actions breathe gently so younger players can spot the next step. */
  private updatePulse(): void {
    this.pulseTween?.stop();
    this.pulseTween = null;
    this.glow.setScale(1).setAlpha(0);
    if (this.tone !== 'primary' || !this.isEffectivelyEnabled()) return;

    this.pulseTween = this.scene.tweens.add({
      targets: this.glow,
      alpha: { from: 0.12, to: 0.72 },
      scale: { from: 0.995, to: 1.035 },
      duration: this.options.glowTone === 'gold' ? 1040 : 760,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  private isEffectivelyEnabled(): boolean {
    return this.enabled && (this.options.allowDuringNarration === true || !this.narrationPlaying);
  }

  private syncEnabledState(): void {
    const enabled = this.isEffectivelyEnabled();
    this.setVisualScale(1);
    this.root.setAlpha(enabled ? 1 : 0.64);
    if (enabled) this.hitArea.setInteractive({ useHandCursor: true });
    else this.hitArea.disableInteractive();
    this.paint(false);
    this.updatePulse();
  }
}
