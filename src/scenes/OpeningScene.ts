import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, Palette, SceneKeys } from '../config/constants';
import { eventBus } from '../events/EventBus';
import { i18n } from '../i18n/LocaleService';
import { gameState } from '../state/GameState';
import { CHAPTER1_ART_MANIFEST } from '../graphics/assetManifest';
import { queueSceneArt } from '../graphics/SceneArtLoader';
import { narrationService } from '../services/NarrationService';
import { createResearchSurface } from '../ui/ResearchUi';
import { createGlobalOxygenStory } from '../ui/GlobalOxygenStory';
import { createStoryHandoff } from '../ui/StoryHandoff';
import { createNarrationStatusBar } from '../ui/NarrationStatusBar';
import { createNarrationTextSequence } from '../ui/NarrationHighlight';
import { createOpeningFilm } from '../ui/OpeningFilm';

/** Approved film → DO → global scale → survey assignment. */
export class OpeningScene extends Phaser.Scene {
  private stage: 'film' | 'research' | 'doCause' = 'film';
  private uiObjects: Phaser.GameObjects.GameObject[] = [];
  constructor() {
    super(SceneKeys.Opening);
  }
  preload(): void {
    queueSceneArt(this, CHAPTER1_ART_MANIFEST);
    narrationService.preload([
      'opening-research-question',
      'opening-do-cause',
      'opening-global-oxygen',
      'opening-dive-handoff',
    ]);
  }
  create(): void {
    narrationService.resetAutomaticStarts();
    const screen = new URLSearchParams(window.location.search).get('screen');
    if (
      gameState.debugMode &&
      [
        'chapter-bridge',
        'dive',
        'briefing',
        'recap',
        'report',
        'do',
        'viewfinder1',
        'viewfinder2',
        'archive',
        'photo-conclusion',
      ].includes(screen ?? '')
    ) {
      this.scene.start(SceneKeys.Dive);
      return;
    }
    this.stage = gameState.debugMode && screen === 'do-cause' ? 'doCause' : 'film';
    eventBus.emit('scene:changed', { sceneKey: SceneKeys.Opening });
    createNarrationStatusBar(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      narrationService.stop();
      this.clearUi();
    });
    this.renderStage();
  }
  private renderStage(): void {
    narrationService.stop();
    this.clearUi();
    if (this.stage === 'film') {
      this.uiObjects.push(
        createOpeningFilm(
          this,
          () => {
            this.stage = 'doCause';
            this.renderStage();
          },
          () => {
            this.stage = 'research';
            this.renderStage();
          },
        ),
      );
    } else if (this.stage === 'doCause') this.renderDoCause();
    else
      this.uiObjects.push(
        createStoryHandoff(this, 'handoff.research', 'opening-research-question', () => {
          this.stage = 'doCause';
          this.renderStage();
        }),
      );
    this.sharpenText();
  }
  private renderDoCause(): void {
    this.uiObjects.push(
      this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x031522, 1).setOrigin(0).setDepth(-10),
    );
    if (this.textures.exists('chapter1-distant-reef-background')) {
      this.uiObjects.push(
        this.add
          .image(GAME_WIDTH / 2, 485, 'chapter1-distant-reef-background')
          .setDisplaySize(GAME_WIDTH, 790)
          .setAlpha(0.2)
          .setDepth(-9),
      );
    }

    const eyebrow = this.add
      .text(72, 48, 'CHAPTER 01  /  WHY DO MATTERS', {
        fontFamily: 'monospace',
        fontSize: '22px',
        color: Palette.accentText,
        fontStyle: 'bold',
      })
      .setDepth(10);
    const title = this.add
      .text(GAME_WIDTH / 2, 102, i18n.t('opening.doCauseTitle'), {
        fontFamily: 'sans-serif',
        fontSize: '48px',
        color: Palette.textLight,
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10);
    const lead = this.add
      .text(GAME_WIDTH / 2, 164, i18n.t('opening.doCauseLead'), {
        fontFamily: 'sans-serif',
        fontSize: '24px',
        color: '#c9e8ed',
        align: 'center',
        wordWrap: { width: 1360, useAdvancedWrap: true },
      })
      .setOrigin(0.5)
      .setDepth(10);

    const water = createResearchSurface(this, 960, 414, 1450, 390, {
      depth: 1,
      fill: 0x0a4055,
      border: Palette.accentSoft,
      borderAlpha: 0.55,
      radius: 28,
      shadow: true,
    });
    const surfaceLine = this.add.rectangle(960, 268, 1380, 4, 0x8df1eb, 0.7).setDepth(3);
    const seabed = this.add.ellipse(960, 566, 1430, 150, 0x355248, 0.96).setDepth(3);
    const doLabel = this.add
      .text(330, 330, i18n.t('opening.doCauseGauge'), {
        fontFamily: 'monospace',
        fontSize: '21px',
        color: '#dffcff',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(6);
    const gaugeBack = this.add.rectangle(330, 445, 52, 170, 0x071a25, 0.92).setDepth(5);
    const gaugeFill = this.add
      .rectangle(330, 490, 34, 130, 0x62ded0, 0.95)
      .setOrigin(0.5, 1)
      .setDepth(6);
    const gaugeValue = this.add
      .text(330, 550, '6.0 mg/L', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#9ff8eb',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(6);

    const fish = this.add.container(910, 382).setDepth(6);
    const makeFish = (x: number, y: number, scale: number, color: number) => {
      const silhouette = this.add.graphics();
      silhouette.fillStyle(color, 1);
      silhouette.fillEllipse(0, 0, 116, 52);
      silhouette.fillTriangle(-48, 0, -92, -31, -92, 31);
      silhouette.fillTriangle(-12, -21, 16, -42, 30, -18);
      silhouette.fillTriangle(-6, 21, 18, 37, 33, 17);
      silhouette.fillStyle(0xb7f4ef, 0.42);
      silhouette.fillEllipse(14, -5, 58, 22);
      silhouette.fillStyle(0x04131f, 1);
      silhouette.fillCircle(38, -8, 4.5);
      silhouette.lineStyle(2, 0x135366, 0.9);
      silhouette.lineBetween(55, 4, 48, 5);
      const view = this.add.container(x, y, [silhouette]).setScale(scale);
      fish.add(view);
      return view;
    };
    makeFish(10, -5, 1, 0x63ccd3);
    makeFish(-118, -48, 0.62, 0x78dce0).setAlpha(0.82);
    makeFish(-155, 46, 0.48, 0x50b9c6).setAlpha(0.75);
    const fishLabel = this.add
      .text(-20, 76, i18n.t('opening.doCauseMobileLife'), {
        fontFamily: 'sans-serif',
        fontSize: '18px',
        color: '#dffcff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    fish.add(fishLabel);

    const benthic = this.add.container(1080, 520).setDepth(6);
    const benthicBody = this.add.ellipse(0, 0, 120, 42, 0xd39d68, 1);
    const benthicDots = this.add.graphics().fillStyle(0xffd2a0, 0.9);
    for (let x = -42; x <= 42; x += 21) benthicDots.fillCircle(x, -4, 4);
    const benthicLabel = this.add
      .text(0, 38, i18n.t('opening.doCauseBenthicLife'), {
        fontFamily: 'sans-serif',
        fontSize: '18px',
        color: '#fff0d0',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    benthic.add([benthicBody, benthicDots, benthicLabel]);

    const zoneLabel = this.add
      .text(1470, 480, i18n.t('opening.doCauseZone'), {
        fontFamily: 'sans-serif',
        fontSize: '28px',
        color: '#ffd080',
        fontStyle: 'bold',
        align: 'center',
        backgroundColor: '#5e321fdd',
        padding: { x: 18, y: 10 },
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(7);

    const mainConsequence = this.add
      .text(GAME_WIDTH / 2, 626, i18n.t('opening.doCauseHeadline'), {
        fontFamily: 'sans-serif',
        fontSize: '29px',
        color: '#ffe3a3',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(8);

    const stepKeys = [
      'opening.doCauseStep1',
      'opening.doCauseStep2',
      'opening.doCauseStep3',
      'opening.doCauseStep4',
      'opening.doCauseStep5',
    ] as const;
    const stepTexts: Phaser.GameObjects.Text[] = [];
    const stepObjects: Phaser.GameObjects.GameObject[] = [];
    stepKeys.forEach((key, index) => {
      const x = 246 + index * 357;
      const card = createResearchSurface(this, x, 735, 315, 142, {
        depth: 4,
        fill: 0x0b2e3d,
        border: index >= 3 ? Palette.gold : Palette.accent,
        borderAlpha: 0.52,
        radius: 18,
        shadow: false,
      });
      const number = this.add
        .text(x, 684, `0${index + 1}`, {
          fontFamily: 'monospace',
          fontSize: '18px',
          color: '#f3cf64',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setDepth(6);
      const text = this.add
        .text(x, 742, i18n.t(key), {
          fontFamily: 'sans-serif',
          fontSize: i18n.getLocale() === 'en' ? '18px' : '21px',
          color: '#e7f8fa',
          fontStyle: 'bold',
          align: 'center',
          lineSpacing: 4,
          wordWrap: { width: 280, useAdvancedWrap: true },
        })
        .setOrigin(0.5)
        .setDepth(6);
      stepTexts.push(text);
      stepObjects.push(card, number, text);
      if (index < stepKeys.length - 1) {
        stepObjects.push(
          this.add
            .text(x + 178, 735, '→', {
              fontFamily: 'sans-serif',
              fontSize: '34px',
              color: '#61c9c8',
              fontStyle: 'bold',
            })
            .setOrigin(0.5)
            .setDepth(6),
        );
      }
    });

    const caution = this.add
      .text(GAME_WIDTH / 2, 842, i18n.t('opening.doCauseCaution'), {
        fontFamily: 'sans-serif',
        fontSize: '20px',
        color: '#ffe8ae',
        align: 'center',
        fontStyle: 'bold',
        wordWrap: { width: 1440, useAdvancedWrap: true },
      })
      .setOrigin(0.5)
      .setDepth(8);
    const missionBridge = this.add
      .text(GAME_WIDTH / 2, 892, i18n.t('opening.doCauseMissionBridge'), {
        fontFamily: 'sans-serif',
        fontSize: i18n.getLocale() === 'en' ? '18px' : '20px',
        color: '#b9f3e7',
        align: 'center',
        fontStyle: 'bold',
        lineSpacing: 3,
        wordWrap: { width: 1460, useAdvancedWrap: true },
      })
      .setOrigin(0.5)
      .setDepth(8);
    const narrationHighlight = createNarrationTextSequence(
      this,
      [[lead], ...stepTexts.map((text) => [text]), [caution], [missionBridge]],
      { depth: 4.5, paddingX: 8, paddingY: 4 },
    );
    const continueButton = this.addButton(1160, 970, i18n.t('opening.doCauseListenFirst'), true);
    continueButton.disableInteractive().setAlpha(0.48);
    const replayButton = this.addButton(760, 970, i18n.t('report.aiVoiceReplay'), false);

    const setVisualProgress = (progress: number): void => {
      const p = Phaser.Math.Clamp(progress, 0, 1);
      gaugeFill.setDisplaySize(34, Math.max(18, 130 * (1 - p * 0.78)));
      const value = 6 - p * 4.3;
      gaugeValue
        .setText(`${value.toFixed(1)} mg/L`)
        .setColor(value < 2.5 ? '#ff9c86' : value < 4 ? '#ffd873' : '#9ff8eb');
      gaugeFill.setFillStyle(value < 2.5 ? 0xf47e68 : value < 4 ? 0xf0c95a : 0x62ded0, 0.95);
      fish.x = Phaser.Math.Linear(910, 1510, Phaser.Math.Clamp((p - 0.36) / 0.3, 0, 1));
      fish.setAlpha(1 - Phaser.Math.Clamp((p - 0.62) / 0.18, 0, 0.82));
      benthic.setAlpha(1 - Phaser.Math.Clamp((p - 0.68) / 0.2, 0, 0.58));
      benthicBody.setFillStyle(p > 0.68 ? 0xa96e5f : 0xd39d68, 1);
      zoneLabel.setAlpha(Phaser.Math.Clamp((p - 0.78) / 0.12, 0, 1));
      mainConsequence.setAlpha(Phaser.Math.Clamp((p - 0.68) / 0.12, 0, 1));
    };
    const unlockContinue = (): void => {
      setVisualProgress(1);
      narrationHighlight.stop(true);
      continueButton
        .setText(i18n.t('deadZone.open'))
        .setInteractive({ useHandCursor: true })
        .setAlpha(1);
      this.pulseTextButton(continueButton);
      replayButton.setText(i18n.t('report.aiVoiceReplay')).setInteractive({ useHandCursor: true });
    };
    const playNarration = (automatic: boolean): void => {
      replayButton.setText(i18n.t('report.aiVoicePlaying')).disableInteractive().setAlpha(0.6);
      const accepted = narrationService.play('opening-do-cause', {
        automatic,
        automaticKey: 'opening-do-cause-screen',
        onStart: () => narrationHighlight.start(),
        onProgress: (progress) => {
          narrationHighlight.setProgress(progress);
          setVisualProgress(progress);
        },
        onComplete: unlockContinue,
        onError: unlockContinue,
        onSkip: unlockContinue,
        onStop: () => narrationHighlight.stop(true),
      });
      if (!accepted) unlockContinue();
    };
    continueButton.on(Phaser.Input.Events.POINTER_UP, () => {
      narrationService.stop();
      const story = createGlobalOxygenStory(this, () => this.goToDive());
      this.uiObjects.push(story);
    });
    replayButton.on(Phaser.Input.Events.POINTER_UP, () => playNarration(false));

    this.uiObjects.push(
      eyebrow,
      title,
      lead,
      water,
      surfaceLine,
      seabed,
      doLabel,
      gaugeBack,
      gaugeFill,
      gaugeValue,
      fish,
      benthic,
      zoneLabel,
      mainConsequence,
      ...stepObjects,
      caution,
      missionBridge,
      ...narrationHighlight.targets,
    );
    setVisualProgress(0);
    this.time.delayedCall(260, () => {
      if (this.stage === 'doCause') playNarration(true);
    });
  }

  private addButton(x: number, y: number, label: string, active: boolean): Phaser.GameObjects.Text {
    const button = this.add
      .text(x, y, label, {
        fontFamily: 'sans-serif',
        fontSize: '20px',
        color: Palette.textLight,
        backgroundColor: active ? '#1c7a74' : '#123c50',
        padding: { x: 22, y: 11 },
        fontStyle: active ? 'bold' : 'normal',
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setInteractive({ useHandCursor: true });
    this.uiObjects.push(button);
    button.on(Phaser.Input.Events.POINTER_OVER, () => button.setScale(1.04));
    button.on(Phaser.Input.Events.POINTER_OUT, () => button.setScale(1));
    return button;
  }

  private pulseTextButton(button: Phaser.GameObjects.Text): void {
    if (button.getData('cta-pulse') === true) return;
    button.setData('cta-pulse', true);
    this.tweens.add({
      targets: button,
      alpha: { from: 0.72, to: 1 },
      duration: 620,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  private goToDive(): void {
    narrationService.stop();
    this.clearUi();
    gameState.selectedChapter = 1;
    this.scene.start(SceneKeys.Dive);
  }
  private clearUi(): void {
    for (const object of this.uiObjects) {
      this.tweens.killTweensOf(object);
      object.destroy();
    }
    this.uiObjects = [];
  }
  private sharpenText(): void {
    for (const object of this.children.list) {
      if (object instanceof Phaser.GameObjects.Text)
        object.setResolution(Math.min(window.devicePixelRatio || 1, 2));
    }
  }
}
