import Phaser from 'phaser';
import { MonitoringSounds } from '../systems/MonitoringSounds';
import { MonitoringInteraction } from '../systems/MonitoringInteraction';
import { GAME_HEIGHT, GAME_WIDTH, Palette, SceneKeys } from '../config/constants';
import { eventBus } from '../events/EventBus';
import { CHAPTER2_ART_MANIFEST } from '../graphics/assetManifest';
import { queueSceneArt } from '../graphics/SceneArtLoader';
import { i18n } from '../i18n/LocaleService';
import { narrationService, type NarrationCueId } from '../services/NarrationService';
import {
  createNarrationTextSequence,
  type NarrationHighlightSequence,
} from '../ui/NarrationHighlight';
import { createNarrationStatusBar } from '../ui/NarrationStatusBar';
import { createResearchSurface, ResearchButton } from '../ui/ResearchUi';

type MethodIndex = 0 | 1 | 2;

const STAGE = { x: 74, y: 244, width: 850, height: 610 } as const;
const OBSERVATION_DURATION_MS = 3000;
const METHOD_KEYS = ['Vessel', 'Fixed', 'Sensor'] as const;
const FIXED_PROBE_SITE_X = [STAGE.x + 480, STAGE.x + 620, STAGE.x + 760] as const;
const FIXED_PROBE_DEPTHS = [260, 365, 485] as const;

/** Three-method teaching animation shared by the Chapter 2 story and debug preview. */
export class MonitoringMethodPrototypeScene extends Phaser.Scene {
  private readonly feedbackSounds = new MonitoringSounds();
  private resultCue: NarrationCueId | null = null;
  private placing = false;
  private deployed: Phaser.GameObjects.Rectangle[] = [];
  private vessel: Phaser.GameObjects.Container | null = null;
  private phaseLabel: Phaser.GameObjects.Text | null = null;
  private guidanceButton: ResearchButton | null = null;
  private interaction = new MonitoringInteraction();
  private pointButtons: ResearchButton[] = [];
  private inspectButton: ResearchButton | null = null;
  private foulingSpots: Phaser.GameObjects.Arc[] = [];
  private methodIndex: MethodIndex = 0;
  private methodRoot: Phaser.GameObjects.Container | null = null;
  private inStory = false;
  private certificateReplay = false;
  private visited = new Set<MethodIndex>();
  private timeCells: Phaser.GameObjects.Container[] = [];
  private timeResult: Phaser.GameObjects.Text | null = null;
  private runButton: ResearchButton | null = null;
  private previousButton: ResearchButton | null = null;
  private nextButton: ResearchButton | null = null;
  private readonly methodButtons: ResearchButton[] = [];
  private readonly timers: Phaser.Time.TimerEvent[] = [];
  private clockLabel: Phaser.GameObjects.Text | null = null;
  private resultLabel: Phaser.GameObjects.Text | null = null;
  private running = false;
  private runCompleted = false;

  constructor() {
    super(SceneKeys.MonitoringMethodPrototype);
  }

  init(data?: { inStory?: boolean; certificateReplay?: boolean }): void {
    this.inStory = data?.inStory === true;
    this.certificateReplay = data?.certificateReplay === true;
    this.visited = new Set<MethodIndex>();
    this.methodButtons.length = 0;
    this.timers.length = 0;
    this.methodRoot = null;
    this.running = false;
  }

  preload(): void {
    queueSceneArt(this, CHAPTER2_ART_MANIFEST);
    narrationService.preload([
      'lab-demo-vessel',
      'lab-demo-fixed',
      'lab-demo-sensor',
      'lab-result-vessel',
      'lab-result-fixed',
      'lab-result-fixed-recorded',
      'lab-result-cleaned',
      'lab-result-sensor',
      'lab-result-missing-depth',
    ]);
  }

  create(): void {
    eventBus.emit('scene:changed', { sceneKey: SceneKeys.MonitoringMethodPrototype });
    this.cameras.main.setBackgroundColor(Palette.deepSea);
    this.createBackdrop();
    this.createHeader();
    this.createMethodTabs();
    this.createNavigation();
    this.bindKeyboardControls();
    createNarrationStatusBar(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.clearTimers();
      this.feedbackSounds.dispose();
      narrationService.stop();
    });
    this.showMethod(this.certificateReplay ? 2 : 0);
  }

  private createBackdrop(): void {
    if (this.textures.exists('chapter2-lab')) {
      this.add
        .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'chapter2-lab')
        .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
        .setAlpha(0.16);
    }
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, Palette.deepSea, 0.8).setOrigin(0);
    const grid = this.add.graphics().setAlpha(0.18);
    grid.lineStyle(1, Palette.accent, 0.32);
    for (let x = 0; x <= GAME_WIDTH; x += 96) grid.lineBetween(x, 0, x, GAME_HEIGHT);
    for (let y = 0; y <= GAME_HEIGHT; y += 90) grid.lineBetween(0, y, GAME_WIDTH, y);
  }

  private createHeader(): void {
    this.add
      .text(58, 38, i18n.t(this.inStory ? 'lab.demoEyebrow' : 'prototype.eyebrow'), {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: `#${Palette.gold.toString(16).padStart(6, '0')}`,
        letterSpacing: 3,
      })
      .setOrigin(0, 0.5);
    this.add
      .text(GAME_WIDTH / 2, 63, i18n.t('prototype.title'), {
        fontFamily: 'sans-serif',
        fontSize: '42px',
        color: Palette.textLight,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, 964, i18n.t('prototype.disclaimer'), {
        fontFamily: 'sans-serif',
        fontSize: '16px',
        color: '#7198aa',
      })
      .setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, 104, i18n.t('prototype.subtitle'), {
        fontFamily: 'sans-serif',
        fontSize: '21px',
        color: Palette.textMuted,
      })
      .setOrigin(0.5);
  }

  private createMethodTabs(): void {
    const positions = [420, 960, 1500] as const;
    METHOD_KEYS.forEach((key, index) => {
      const button = new ResearchButton(
        this,
        positions[index] ?? GAME_WIDTH / 2,
        175,
        420,
        78,
        `${index + 1}  ${i18n.t(`lab.demo${key}Title`)}`,
        {
          tone: index === 0 ? 'primary' : 'secondary',
          glowTone: 'none',
          fontSize: 21,
          allowDuringNarration: false,
          onPress: () => this.showMethod(index as MethodIndex),
        },
      );
      this.methodButtons.push(button);
    });
  }

  private createNavigation(): void {
    new ResearchButton(
      this,
      185,
      1015,
      290,
      82,
      i18n.t(this.certificateReplay ? 'certificate.back' : 'prototype.back'),
      {
        tone: 'secondary',
        allowDuringNarration: true,
        onPress: () => this.returnToComparison(),
      },
    );
    const soundButton = new ResearchButton(this, 550, 1015, 230, 60, i18n.t('prototype.soundOn'), {
      tone: 'secondary',
      fontSize: 20,
      allowDuringNarration: true,
      onPress: () => {
        this.feedbackSounds.muted = !this.feedbackSounds.muted;
        soundButton.setText(
          i18n.t(this.feedbackSounds.muted ? 'prototype.soundOff' : 'prototype.soundOn'),
        );
      },
    });
    this.previousButton = new ResearchButton(
      this,
      1240,
      1015,
      210,
      82,
      i18n.t('prototype.previous'),
      {
        tone: 'secondary',
        allowDuringNarration: true,
        onPress: () => this.showMethod(Math.max(0, this.methodIndex - 1) as MethodIndex),
      },
    );
    this.runButton = new ResearchButton(this, 1495, 1015, 280, 84, i18n.t('lab.demoRun'), {
      tone: 'primary',
      glowTone: 'gold',
      allowDuringNarration: true,
      onPress: () => this.runCurrentMethod(),
    });
    this.nextButton = new ResearchButton(this, 1780, 1015, 230, 82, i18n.t('prototype.next'), {
      tone: 'secondary',
      glowTone: 'gold',
      allowDuringNarration: true,
      onPress: () => {
        if (this.methodIndex === 2 && this.inStory) this.returnToSummary();
        else this.showMethod(Math.min(2, this.methodIndex + 1) as MethodIndex);
      },
    });
  }

  private bindKeyboardControls(): void {
    this.input.keyboard?.on('keydown-ONE', () => this.selectPoint(0));
    this.input.keyboard?.on('keydown-TWO', () => this.selectPoint(1));
    this.input.keyboard?.on('keydown-THREE', () => this.selectPoint(2));
    this.input.keyboard?.on('keydown-LEFT', () => {
      this.showMethod(Math.max(0, this.methodIndex - 1) as MethodIndex);
    });
    this.input.keyboard?.on('keydown-RIGHT', () => {
      this.showMethod(Math.min(2, this.methodIndex + 1) as MethodIndex);
    });
    this.input.keyboard?.on('keydown-I', () => this.inspectResult());
    this.input.keyboard?.on('keydown-SPACE', () => this.runCurrentMethod());
  }

  private showMethod(index: MethodIndex, narrate = true): void {
    if (this.running) return;
    const furthest = this.visited.size === 0 ? 0 : Math.min(2, Math.max(...this.visited) + 1);
    if (this.inStory && index > furthest) return;
    narrationService.stop();
    this.clearTimers();
    this.resultCue = null;
    this.placing = false;
    this.deployed = [];
    this.vessel = null;
    this.phaseLabel = null;
    this.interaction = new MonitoringInteraction();
    this.pointButtons = [];
    this.inspectButton = null;
    this.foulingSpots = [];
    this.methodIndex = index;
    this.runCompleted = false;
    if (this.methodRoot) this.tweens.killTweensOf(this.methodRoot.getAll());
    this.methodRoot?.destroy(true);
    this.clockLabel = null;
    this.resultLabel = null;
    this.timeCells = [];
    this.timeResult = null;
    this.methodRoot = this.add.container(0, 0);
    this.methodButtons.forEach((button, buttonIndex) => {
      const active = buttonIndex === index;
      button.setTone(active ? 'primary' : 'secondary');
      button.setText(this.methodTabLabel(buttonIndex));
      button.setEnabled(!this.inStory || buttonIndex <= furthest);
    });
    this.previousButton?.setEnabled(index > 0);
    this.nextButton
      ?.setText(index === 2 && this.inStory ? i18n.t('lab.demoSummary') : i18n.t('prototype.next'))
      .setTone('secondary')
      .setEnabled(index < 2 && this.visited.has(index));
    this.runButton?.setText(i18n.t('prototype.observeNow')).setTone('primary').setEnabled(false);

    this.createOceanStage();
    this.createTimeBand();
    this.createStepStrip();
    this.createMethodVisual();
    this.createPointControls();
    if (narrate) this.playMethodNarration();
  }

  private createPointControls(): void {
    const root = this.requireMethodRoot();
    const depths = [190, 340, 490];
    depths.forEach((depth, index) => {
      const x = this.methodIndex === 1 ? (FIXED_PROBE_SITE_X[index] ?? 724) : STAGE.x + 650;
      const y =
        this.methodIndex === 1 ? STAGE.y + (FIXED_PROBE_DEPTHS[index] ?? 485) : STAGE.y + depth;
      const label = `${index + 1} · ${i18n.t(`prototype.point${this.methodIndex === 1 ? 'Site' : 'Depth'}${index}`)}`;
      const button = new ResearchButton(this, x, y, this.methodIndex === 1 ? 124 : 230, 84, label, {
        tone: 'primary',
        glowTone: 'gold',
        fontSize: 20,
        onPress: () => this.selectPoint(index),
      });
      root.add(button.root);
      this.pointButtons.push(button);
    });
    this.runButton?.setEnabled(false);
    this.resultLabel?.setText(i18n.t(`prototype.choose${this.methodIndex}`));
  }

  private selectPoint(index: number): void {
    if (narrationService.isPlaying()) return;
    if (this.placing || !this.interaction.beginPlacement(index)) {
      this.feedbackSounds.play('blocked');
      if (!this.running && !this.runCompleted)
        this.resultLabel?.setText(
          i18n.t(this.placing ? 'prototype.placing' : 'prototype.alreadyPlaced'),
        );
      return;
    }
    this.feedbackSounds.play('place');
    this.placing = true;
    this.runButton?.setEnabled(false);
    this.pointButtons[index]?.root.setVisible(false);
    this.activateStep(0);
    this.resultLabel?.setText(i18n.t('prototype.placing'));
    this.deployAtPoint(index);
  }

  /** A click operates the device immediately; no separate selection confirmation. */
  private deployAtPoint(index: number): void {
    const root = this.requireMethodRoot();
    const x = this.methodIndex === 1 ? (FIXED_PROBE_SITE_X[index] ?? 724) : STAGE.x + 650;
    const y =
      STAGE.y + (this.methodIndex === 1 ? (FIXED_PROBE_DEPTHS[index] ?? 485) : 190 + index * 150);
    const top = STAGE.y + 145;
    const device = this.add.rectangle(x, top, 28, 48, Palette.gold).setStrokeStyle(2, 0xe5fbf6);
    root.add(device);
    this.deployed.push(device);
    if (this.methodIndex === 0 && !this.vessel) {
      this.vessel = this.createResearchVessel(x - 64, STAGE.y + 88);
      root.add(this.vessel);
    }
    if (this.methodIndex === 1) root.add(this.createFixedBuoy(x, STAGE.y + 112));
    const line = this.add.graphics();
    root.add(line);
    this.tweens.add({
      targets: device,
      y,
      duration: 750,
      ease: 'Sine.Out',
      onUpdate: () => {
        line.clear().lineStyle(3, Palette.accentSoft, 0.7);
        line.lineBetween(this.methodIndex === 2 ? STAGE.x + 550 : x, top - 20, device.x, device.y);
      },
      onComplete: () => {
        if (this.methodIndex === 0) {
          this.flashReading(x, y);
          const record = this.add
            .text(x + 30, y, i18n.t('prototype.sampleRecord'), {
              fontFamily: 'sans-serif',
              fontSize: '19px',
              color: '#e5fbf6',
              backgroundColor: '#103e50',
              padding: { x: 8, y: 5 },
            })
            .setOrigin(0, 0.5);
          root.add(record);
          this.tweens.add({
            targets: device,
            y: top,
            duration: 450,
            onComplete: () => {
              device.setVisible(false);
              line.clear();
              this.placementComplete();
            },
          });
        } else {
          device.setFillStyle(Palette.accentDark);
          this.createPulse(x, y, Palette.accentSoft, 900);
          if (this.methodIndex === 2) {
            const packet = this.add.circle(x, y, 6, Palette.gold);
            root.add(packet);
            this.tweens.add({
              targets: packet,
              x: STAGE.x + 550,
              y: top - 20,
              duration: 450,
              onComplete: () => packet.destroy(),
            });
          }
          this.placementComplete();
        }
      },
    });
  }

  private placementComplete(): void {
    this.placing = false;
    const allPlaced = this.interaction.finishPlacement();
    this.feedbackSounds.play('success');
    this.resultLabel?.setText(
      `${this.interaction.points.size}/3 · ${i18n.t('prototype.placeMore')}`,
    );
    this.runButton?.setEnabled(true);
    if (allPlaced) this.runCurrentMethod();
  }

  private createOceanStage(): void {
    const root = this.requireMethodRoot();
    const surface = this.add.graphics();
    surface.fillStyle(Palette.modal, 0.98);
    surface.fillRoundedRect(STAGE.x, STAGE.y, STAGE.width, STAGE.height, 24);
    surface.lineStyle(2, Palette.accentSoft, 0.42);
    surface.strokeRoundedRect(STAGE.x, STAGE.y, STAGE.width, STAGE.height, 24);
    surface.fillGradientStyle(0x0e5572, 0x0e5572, 0x062c45, 0x062c45, 0.98);
    surface.fillRect(STAGE.x + 18, STAGE.y + 104, STAGE.width - 36, STAGE.height - 144);
    surface.fillStyle(0x385b55, 1);
    surface.fillEllipse(STAGE.x + STAGE.width / 2, STAGE.y + STAGE.height - 42, 780, 105);
    surface.lineStyle(3, Palette.accentSoft, 0.8);
    surface.lineBetween(STAGE.x + 18, STAGE.y + 104, STAGE.x + STAGE.width - 18, STAGE.y + 104);
    root.add(surface);

    const methodKey = METHOD_KEYS[this.methodIndex];
    root.add(
      this.add
        .text(STAGE.x + 32, STAGE.y + 28, i18n.t(`prototype.${methodKey.toLowerCase()}Question`), {
          fontFamily: 'sans-serif',
          fontSize: '25px',
          color: Palette.textLight,
          fontStyle: 'bold',
        })
        .setOrigin(0, 0.5),
    );
    this.clockLabel = this.add
      .text(STAGE.x + STAGE.width - 32, STAGE.y + 28, '00:00 / 24:00', {
        fontFamily: 'monospace',
        fontSize: '22px',
        color: '#8ce8df',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);
    root.add(this.clockLabel);
    root.add(
      this.add
        .text(STAGE.x + 44, STAGE.y + 132, i18n.t('prototype.surface'), {
          fontFamily: 'sans-serif',
          fontSize: '17px',
          color: '#b7d9e5',
        })
        .setOrigin(0),
    );
    root.add(
      this.add
        .text(STAGE.x + 44, STAGE.y + STAGE.height - 95, i18n.t('prototype.nearBed'), {
          fontFamily: 'sans-serif',
          fontSize: '17px',
          color: '#c9d8b2',
        })
        .setOrigin(0),
    );
  }

  private createTimeBand(): void {
    const root = this.requireMethodRoot();
    root.add(
      createResearchSurface(this, 1412, 449, 884, 410, {
        fill: Palette.modalRaised,
        borderAlpha: 0.45,
        shadow: false,
      }),
    );
    root.add(
      this.add.text(1006, 276, i18n.t('prototype.timeTitle'), {
        fontFamily: 'sans-serif',
        fontSize: '27px',
        color: Palette.textLight,
        fontStyle: 'bold',
      }),
    );
    const times = ['afternoon', 'night', 'dawn'] as const;
    const icons = ['☀', '☾', '◌'] as const;
    times.forEach((time, index) => {
      const x = 1115 + index * 294;
      const panel = this.add
        .rectangle(0, 0, 254, 230, Palette.card, 1)
        .setStrokeStyle(2, Palette.accentSoft, 0.45);
      const icon = this.add
        .text(0, -50, icons[index] ?? '◌', {
          fontFamily: 'sans-serif',
          fontSize: '54px',
          color: '#f0c95a',
        })
        .setOrigin(0.5);
      const label = this.add
        .text(0, 18, i18n.t(`prototype.time.${time}`), {
          fontFamily: 'sans-serif',
          fontSize: '24px',
          color: Palette.textLight,
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      const cell = this.add.container(x, 435, [panel, icon, label]).setAlpha(0.48);
      root.add(cell);
      this.timeCells.push(cell);
    });
    this.timeResult = this.add
      .text(1412, 602, i18n.t('prototype.timeWaiting'), {
        fontFamily: 'sans-serif',
        fontSize: '23px',
        color: '#f0c95a',
        fontStyle: 'bold',
        align: 'center',
        wordWrap: { width: 790, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    root.add(this.timeResult);
  }

  private showTimeResult(method: MethodIndex): void {
    const results = [
      ['recorded', 'unknown', 'unknown'],
      ['recorded', 'recorded', this.interaction.hasNearBedRecord ? 'gap' : 'recorded'],
      ['recorded', 'recorded', this.interaction.hasNearBedRecord ? 'lowOxygen' : 'unknown'],
    ] as const;
    const state = results[method];
    this.timeCells.forEach((cell, index) => {
      cell.getByName('result')?.destroy();
      const result = state?.[index] ?? 'unknown';
      cell.setAlpha(1);
      const marker = this.add
        .text(0, 75, i18n.t(`prototype.timeState.${result}`), {
          fontFamily: 'sans-serif',
          fontSize: '20px',
          color: result === 'lowOxygen' ? '#ffbd91' : result === 'recorded' ? '#9af0b0' : '#ffe28b',
          fontStyle: 'bold',
          align: 'center',
          wordWrap: { width: 220, useAdvancedWrap: true },
        })
        .setOrigin(0.5);
      marker.setName('result');
      cell.add(marker);
    });
    const key =
      method === 0
        ? 'prototype.timeResult.vessel'
        : method === 1
          ? this.interaction.hasNearBedRecord
            ? 'prototype.timeResult.fixed'
            : 'prototype.fixedNoGap'
          : this.interaction.hasNearBedRecord
            ? 'prototype.timeResult.sensor'
            : 'prototype.missingDepth';
    this.timeResult?.setText(i18n.t(key));
  }

  private createStepStrip(): void {
    const root = this.requireMethodRoot();
    const stepSurface = createResearchSurface(this, 1412, 789, 884, 244, {
      fill: Palette.modalRaised,
      borderAlpha: 0.34,
      shadow: false,
    });
    root.add(stepSurface);
    this.phaseLabel = this.add
      .text(1412, 735, i18n.t('prototype.taskTitle'), {
        fontFamily: 'sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#f0c95a',
        align: 'center',
        wordWrap: { width: 800, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    this.resultLabel = this.add
      .text(1412, 800, i18n.t(`prototype.choose${this.methodIndex}`), {
        fontFamily: 'sans-serif',
        fontSize: '24px',
        color: '#e5fbf6',
        align: 'center',
        wordWrap: { width: 800, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    root.add([this.phaseLabel, this.resultLabel]);
    this.guidanceButton = new ResearchButton(
      this,
      1412,
      875,
      340,
      56,
      i18n.t('prototype.replayGuide'),
      {
        tone: 'secondary',
        fontSize: 20,
        onPress: () => this.playMethodNarration(false, this.resultCue ?? undefined),
      },
    );
    root.add(this.guidanceButton.root);
  }

  private createMethodVisual(): void {
    if (this.methodIndex === 0) this.createVesselVisual();
    else if (this.methodIndex === 1) this.createFixedVisual();
    else this.createSensorVisual();
    if (this.methodIndex === 2) {
      this.requireMethodRoot().add(
        this.add
          .text(960, 933, i18n.t('prototype.sensorDisclaimer'), {
            fontFamily: 'sans-serif',
            fontSize: '18px',
            color: '#a9c8d2',
            align: 'center',
          })
          .setOrigin(0.5),
      );
    }
  }

  private createVesselVisual(): void {
    const root = this.requireMethodRoot();
    const plate = this.add
      .rectangle(STAGE.x + 310, STAGE.y + 228, 365, 170, 0x07131c, 0.88)
      .setStrokeStyle(2, Palette.gold, 0.55);
    const image = this.add
      .image(STAGE.x + 310, STAGE.y + 228, 'chapter2-method-boat-sampling')
      .setOrigin(0.5);
    this.fitImageInside(image, 340, 150);
    root.add([plate, image]);
    this.addDepthGuides(root, STAGE.x + 650);
  }

  private createFixedVisual(): void {
    const root = this.requireMethodRoot();
    const plate = this.add
      .rectangle(STAGE.x + 205, STAGE.y + 305, 250, 240, 0x07131c, 0.88)
      .setStrokeStyle(2, Palette.accent, 0.42);
    const image = this.add
      .image(STAGE.x + 205, STAGE.y + 305, 'chapter2-method-traditional-fixed-probe')
      .setOrigin(0.5);
    this.fitImageInside(image, 230, 220);
    root.add([plate, image]);

    const guides = this.add.graphics();
    guides.lineStyle(2, Palette.accentSoft, 0.18);
    FIXED_PROBE_SITE_X.forEach((x, index) => {
      const depth = FIXED_PROBE_DEPTHS[index] ?? 485;
      guides.lineBetween(x, STAGE.y + 130, x, STAGE.y + depth);
      guides.strokeRoundedRect(x - 17, STAGE.y + depth - 30, 34, 60, 7);
    });
    root.add(guides);
    root.add(
      this.add
        .text(STAGE.x + 620, STAGE.y + 150, i18n.t('prototype.fixedCoverage'), {
          fontFamily: 'sans-serif',
          fontSize: '16px',
          color: '#9bcbd4',
          fontStyle: 'bold',
          backgroundColor: '#071d2bcc',
          padding: { x: 10, y: 5 },
        })
        .setOrigin(0.5),
    );
    FIXED_PROBE_SITE_X.forEach((x, index) => {
      root.add(
        this.add
          .text(x, STAGE.y + 185, String.fromCharCode(65 + index), {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#8ce8df',
            fontStyle: 'bold',
          })
          .setOrigin(0.5),
      );
    });
  }

  private createSensorVisual(): void {
    const root = this.requireMethodRoot();
    const plate = this.add
      .rectangle(STAGE.x + 265, STAGE.y + 320, 330, 330, 0xf4f0df, 1)
      .setStrokeStyle(3, Palette.gold, 0.85);
    const image = this.add
      .image(STAGE.x + 265, STAGE.y + 320, 'chapter2-do-sensor-product')
      .setOrigin(0.5);
    this.fitImageInside(image, 300, 300);
    root.add([plate, image]);
    this.addDepthGuides(root, STAGE.x + 650);
    root.add(
      this.add
        .text(STAGE.x + 550, STAGE.y + 112, i18n.t('prototype.recordHub'), {
          fontFamily: 'sans-serif',
          fontSize: '19px',
          color: '#e5fbf6',
          backgroundColor: '#143e50',
          padding: { x: 10, y: 6 },
        })
        .setOrigin(0.5),
    );
  }

  /** Preserve source proportions while fitting supplied product/method photography. */
  private fitImageInside(
    image: Phaser.GameObjects.Image,
    maxWidth: number,
    maxHeight: number,
  ): void {
    const sourceWidth = Math.max(1, image.width);
    const sourceHeight = Math.max(1, image.height);
    const scale = Math.min(maxWidth / sourceWidth, maxHeight / sourceHeight);
    image.setDisplaySize(sourceWidth * scale, sourceHeight * scale);
  }

  private addDepthGuides(root: Phaser.GameObjects.Container, x: number): void {
    const guide = this.add.graphics();
    guide.lineStyle(2, Palette.accentSoft, 0.22);
    for (const y of [STAGE.y + 190, STAGE.y + 340, STAGE.y + 490]) {
      guide.lineBetween(x - 130, y, x + 130, y);
      guide.strokeCircle(x, y, 18);
    }
    root.add(guide);
  }

  private runCurrentMethod(): void {
    if (this.placing) {
      this.feedbackSounds.play('blocked');
      return;
    }
    if (this.running || (narrationService.isPlaying() && !this.runCompleted)) return;
    if (this.runCompleted) {
      const currentMethod = this.methodIndex;
      this.showMethod(currentMethod, false);
      return;
    }
    if (!this.interaction.start()) {
      this.feedbackSounds.play('blocked');
      return;
    }
    this.pointButtons.forEach((button) => button.root.setVisible(false));
    this.inspectButton?.root.setVisible(false);
    this.running = true;
    this.guidanceButton?.setEnabled(false);
    this.activateStep(1);
    this.runButton?.setText(i18n.t('lab.demoRunning')).setEnabled(false);
    this.previousButton?.setEnabled(false);
    this.nextButton?.setEnabled(false);
    this.methodButtons.forEach((button) => button.setEnabled(false));
    this.resultLabel?.setText(i18n.t('prototype.watchSteps')).setColor('#f3d777');
    this.activateStep(1);
    this.animateClock();
    if (this.methodIndex === 0) this.animateVessel();
    else if (this.methodIndex === 1) this.animateFixedProbe();
    else this.animateSensorNetwork();
  }

  private animateClock(): void {
    // Share the scene clock with result callbacks, including after background throttling.
    for (let hour = 1; hour <= 24; hour += 1) {
      this.schedule((OBSERVATION_DURATION_MS * hour) / 24, () => {
        this.clockLabel?.setText(`${String(hour).padStart(2, '0')}:00 / 24:00`);
      });
    }
  }

  private animateVessel(): void {
    // Sampling already happened in response to the pupil's clicks.
    if (this.vessel)
      this.tweens.add({
        targets: this.vessel,
        x: STAGE.x + STAGE.width + 80,
        alpha: 0,
        duration: 1300,
      });
    this.schedule(1400, () => {
      this.showTimeResult(0);
      this.activateStep(2);
    });
    this.schedule(OBSERVATION_DURATION_MS, () => this.finishRun());
  }

  /** A readable research-vessel silhouette: hull, bridge, windows, mast and sampling crane. */
  private createResearchVessel(x: number, y: number): Phaser.GameObjects.Container {
    const vessel = this.add.container(x, y);
    const art = this.add.graphics();

    // Wake makes direction of travel obvious.
    art.lineStyle(3, 0xd8fff8, 0.5);
    art.lineBetween(-112, 36, -72, 36);
    art.lineBetween(-102, 45, -58, 45);

    // Deep-blue hull with a warm safety stripe and a clear bow.
    art.fillStyle(0x173f59, 1);
    art.beginPath();
    art.moveTo(-88, 7);
    art.lineTo(91, 7);
    art.lineTo(67, 38);
    art.lineTo(-57, 38);
    art.lineTo(-88, 23);
    art.closePath();
    art.fillPath();
    art.fillStyle(0xe6a94b, 1);
    art.fillRect(-66, 12, 142, 7);
    art.lineStyle(3, 0xf4f0df, 0.95);
    art.lineBetween(-75, 5, 80, 5);

    // Cabin and raised wheelhouse.
    art.fillStyle(0xf4f0df, 1);
    art.fillRoundedRect(-29, -26, 85, 32, 5);
    art.fillRoundedRect(-5, -48, 54, 24, 4);
    art.fillStyle(0x2b7895, 1);
    for (const windowX of [-20, 1, 22, 36]) art.fillRoundedRect(windowX, -18, 14, 12, 3);
    art.fillRect(4, -42, 36, 12);

    // Mast, flag and stern sampling crane.
    art.lineStyle(4, 0xf0c95a, 1);
    art.lineBetween(19, -48, 19, -82);
    art.lineBetween(19, -72, 47, -60);
    art.fillStyle(0x67d5ce, 1);
    art.fillTriangle(21, -80, 47, -72, 21, -64);
    art.lineStyle(5, 0xf4f0df, 1);
    art.lineBetween(54, -4, 77, -37);
    art.lineBetween(77, -37, 92, -5);
    art.fillStyle(0xf0c95a, 1);
    art.fillCircle(92, -4, 5);

    vessel.add(art);
    return vessel;
  }

  private animateFixedProbe(): void {
    const root = this.requireMethodRoot();
    this.deployed.forEach((probe, probeIndex) => {
      this.createPulse(probe.x, probe.y, Palette.accentSoft, 1800);
      for (let spotIndex = 0; spotIndex < 6; spotIndex += 1) {
        this.schedule(800 + spotIndex * 120, () => {
          const spot = this.add.circle(
            probe.x + ((spotIndex % 3) - 1) * 9,
            probe.y - 16 + Math.floor(spotIndex / 3) * 22,
            5 + (probeIndex % 2),
            0x79bd68,
          );
          root.add(spot);
          this.foulingSpots.push(spot);
        });
      }
    });
    root.add(
      this.add
        .text(STAGE.x + 610, STAGE.y + 555, i18n.t('prototype.foulingLegend'), {
          fontFamily: 'sans-serif',
          fontSize: '21px',
          color: '#bceca8',
          backgroundColor: '#092633',
          padding: { x: 12, y: 6 },
        })
        .setOrigin(0.5),
    );
    this.schedule(1800, () => {
      this.showTimeResult(1);
      this.activateStep(2);
    });
    this.schedule(OBSERVATION_DURATION_MS, () => this.finishRun());
  }

  /** Small but recognisable surface buoy used above each conventional fixed probe. */
  private createFixedBuoy(x: number, y: number): Phaser.GameObjects.Container {
    const buoy = this.add.container(x, y);
    const art = this.add.graphics();
    art.fillStyle(0xf0c95a, 1);
    art.fillEllipse(0, 5, 48, 19);
    art.fillRoundedRect(-13, -20, 26, 30, 6);
    art.fillStyle(0xe66d4f, 1);
    art.fillRect(-13, -7, 26, 8);
    art.lineStyle(3, 0xf4f0df, 0.95);
    art.lineBetween(0, -20, 0, -36);
    art.fillStyle(0xff8d57, 1);
    art.fillCircle(0, -39, 5);
    art.lineStyle(2, 0xb8f4ef, 0.5);
    art.lineBetween(-34, 15, -14, 15);
    art.lineBetween(14, 15, 34, 15);
    buoy.add(art);
    return buoy;
  }

  private animateSensorNetwork(): void {
    const root = this.requireMethodRoot();
    this.deployed.forEach((node) => this.createPulse(node.x, node.y, Palette.accentSoft, 2600));
    root.add(
      this.add
        .text(STAGE.x + 400, STAGE.y + 555, i18n.t('lab.demoSensorFoulingLabel'), {
          fontFamily: 'sans-serif',
          fontSize: '17px',
          color: '#dcd4ff',
          backgroundColor: '#11152add',
          padding: { x: 10, y: 6 },
        })
        .setOrigin(0.5),
    );
    this.schedule(2200, () => {
      this.showTimeResult(2);
      this.activateStep(2);
      if (this.interaction.hasNearBedRecord) {
        const nearBed = this.deployed.find((node) => node.y > STAGE.y + 450);
        nearBed?.setFillStyle(0xe79759);
        if (nearBed) this.createPulse(nearBed.x, nearBed.y, 0xe79759, 1800);
        this.feedbackSounds.play('notice');
      }
    });
    this.schedule(OBSERVATION_DURATION_MS, () => this.finishRun());
  }

  private flashReading(x: number, y: number): void {
    const root = this.requireMethodRoot();
    const ring = this.add
      .circle(x, y, 12, Palette.gold, 0.9)
      .setStrokeStyle(4, 0xffffff, 0.9)
      .setScale(0.2);
    const check = this.add
      .text(x + 28, y, '✓', {
        fontFamily: 'sans-serif',
        fontSize: '24px',
        color: '#ffe28b',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5)
      .setAlpha(0);
    root.add([ring, check]);
    this.tweens.add({ targets: ring, scale: 1.35, alpha: 0.18, duration: 650 });
    this.tweens.add({ targets: check, alpha: 1, duration: 250 });
  }

  private createPulse(x: number, y: number, color: number, duration: number): void {
    const root = this.requireMethodRoot();
    const ring = this.add.circle(x, y, 22, 0x000000, 0).setStrokeStyle(4, color, 0.8);
    root.add(ring);
    this.tweens.add({
      targets: ring,
      scale: 2.3,
      alpha: 0,
      duration: 900,
      repeat: Math.max(0, Math.floor(duration / 900) - 1),
      onComplete: () => ring.destroy(),
    });
  }

  private activateStep(index: number): void {
    this.phaseLabel?.setText(i18n.t(`prototype.phase${index}`));
  }

  private finishRun(): void {
    this.running = false;
    this.guidanceButton?.setEnabled(true);
    this.activateStep(2);
    this.runCompleted = true;
    this.interaction.finish();
    this.runButton?.setText(i18n.t('prototype.retryChoices')).setEnabled(true);
    this.previousButton?.setEnabled(this.methodIndex > 0);
    this.clockLabel?.setText('24:00 / 24:00');
    const resultKey =
      this.methodIndex === 0
        ? 'prototype.inspectVesselResult'
        : this.methodIndex === 1
          ? this.interaction.hasNearBedRecord
            ? 'prototype.fixedResult'
            : 'prototype.fixedRecordedResult'
          : this.interaction.hasNearBedRecord
            ? 'prototype.inspectSensorResult'
            : 'prototype.missingDepth';
    this.resultLabel?.setText(i18n.t(resultKey)).setColor('#aaf2bb');
    this.showTimeResult(this.methodIndex);
    // Cleaning is an optional, meaningful action. Reading results needs no extra click.
    if (this.methodIndex === 1) {
      this.deployed.forEach((probe) => {
        probe.setInteractive({ useHandCursor: true }).on('pointerup', () => this.inspectResult());
        this.createPulse(probe.x, probe.y, Palette.gold, 4500);
      });
      this.inspectButton = new ResearchButton(
        this,
        1412,
        680,
        700,
        48,
        i18n.t('prototype.inspect1'),
        {
          tone: 'primary',
          glowTone: 'gold',
          fontSize: 22,
          onPress: () => this.inspectResult(),
        },
      );
      this.requireMethodRoot().add(this.inspectButton.root);
    }
    this.completeMethod();
    this.resultCue =
      this.methodIndex === 0
        ? 'lab-result-vessel'
        : this.methodIndex === 1
          ? this.interaction.hasNearBedRecord
            ? 'lab-result-fixed'
            : 'lab-result-fixed-recorded'
          : this.interaction.hasNearBedRecord
            ? 'lab-result-sensor'
            : 'lab-result-missing-depth';
    this.guidanceButton?.setText(i18n.t('prototype.replayResult'));
    this.playMethodNarration(false, this.resultCue);
  }

  private inspectResult(): void {
    if (this.methodIndex !== 1 || narrationService.isPlaying() || !this.interaction.inspect())
      return;
    this.inspectButton?.setEnabled(false).setText(i18n.t('prototype.cleaned'));
    this.feedbackSounds.play('success');
    this.foulingSpots.forEach((spot) => spot.setVisible(false));
    this.resultLabel?.setText(i18n.t('prototype.inspectFixedResult')).setColor('#aaf2bb');
    this.resultCue = 'lab-result-cleaned';
    this.playMethodNarration(false, this.resultCue);
  }

  private completeMethod(): void {
    this.runButton?.setTone(
      this.methodIndex === 2 && !this.interaction.hasNearBedRecord ? 'primary' : 'secondary',
    );
    if (this.methodIndex === 2 && !this.interaction.hasNearBedRecord) return;
    this.visited.add(this.methodIndex);
    this.methodButtons.forEach((button, index) => button.setText(this.methodTabLabel(index)));
    this.runButton?.setText(i18n.t('prototype.retryChoices')).setEnabled(true);
    this.runButton?.setTone('secondary');
    this.nextButton?.setTone('primary');
    this.previousButton?.setEnabled(this.methodIndex > 0);
    this.nextButton?.setEnabled(this.methodIndex < 2 || this.inStory);
    this.methodButtons.forEach((button, index) =>
      button.setEnabled(!this.inStory || index <= Math.max(...this.visited) + 1),
    );
  }

  private methodTabLabel(index: number): string {
    const key = METHOD_KEYS[index] ?? 'Vessel';
    return `${this.visited.has(index as MethodIndex) ? '✓ ' : ''}${index + 1}  ${i18n.t(`lab.demo${key}Title`)}`;
  }

  private playMethodNarration(automatic = true, resultCue?: NarrationCueId): void {
    if (this.running || this.placing) return;
    const cues = ['lab-demo-vessel', 'lab-demo-fixed', 'lab-demo-sensor'] as const;
    const cue: NarrationCueId | undefined = resultCue ?? cues[this.methodIndex];
    if (cue === undefined) return;
    // Result audio is optional: retry and continue remain available immediately.
    this.runButton?.setEnabled(resultCue !== undefined && this.runCompleted);
    const originalText = this.resultLabel?.text ?? '';
    const phrases = i18n.t(`narrationCaption.${cue}`).match(/[^。！？.!?]+[。！？.!?]?/g) ?? [];
    const total = phrases.reduce((sum, phrase) => sum + phrase.length, 0);
    let activePhrase = -1;
    let highlight: NarrationHighlightSequence | null = null;
    const unlock = (): void => {
      highlight?.destroy();
      highlight = null;
      this.resultLabel?.setText(originalText);
      this.runButton?.setEnabled(this.runCompleted || this.interaction.points.size > 0);
    };
    const accepted = narrationService.play(cue, {
      automatic,
      automaticKey: `method-story-${this.methodIndex}-${this.visited.size}`,
      onProgress: (progress) => {
        let accumulated = 0;
        const position = Math.min(0.999999, progress) * total;
        const index = phrases.findIndex((phrase) => {
          accumulated += phrase.length;
          return position < accumulated;
        });
        if (index < 0 || !this.resultLabel) return;
        if (activePhrase !== index) {
          activePhrase = index;
          highlight?.destroy();
          this.resultLabel.setText(phrases[index] ?? '');
          highlight = createNarrationTextSequence(this, [[this.resultLabel]]);
          highlight.start();
        }
        const phraseLength = phrases[index]?.length ?? 1;
        highlight?.setProgress((position - (accumulated - phraseLength)) / phraseLength);
      },
      onComplete: unlock,
      onError: unlock,
      onSkip: unlock,
      onStop: unlock,
    });
    if (!accepted) unlock();
  }

  private schedule(delay: number, callback: () => void): void {
    this.timers.push(this.time.delayedCall(delay, callback));
  }

  private clearTimers(): void {
    for (const timer of this.timers.splice(0)) timer.remove(false);
  }

  private requireMethodRoot(): Phaser.GameObjects.Container {
    if (this.methodRoot === null) throw new Error('Method prototype root is not ready.');
    return this.methodRoot;
  }

  private returnToComparison(): void {
    if (this.certificateReplay) {
      narrationService.stop();
      this.scene.stop();
      this.scene.wake(SceneKeys.Chapter2Lab);
      return;
    }
    narrationService.stop();
    if (this.inStory) {
      this.scene.start(SceneKeys.Chapter2Lab, { entryScreen: 'comparison' });
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('debug', '1');
    url.searchParams.set('screen', 'comparison');
    window.history.replaceState({}, '', url);
    this.scene.start(SceneKeys.Chapter2Lab);
  }

  private returnToSummary(): void {
    narrationService.stop();
    this.scene.start(SceneKeys.Chapter2Lab, { entryScreen: 'summary' });
  }
}
