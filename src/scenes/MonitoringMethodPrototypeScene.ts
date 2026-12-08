import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, Palette, SceneKeys } from '../config/constants';
import { eventBus } from '../events/EventBus';
import { CHAPTER2_ART_MANIFEST } from '../graphics/assetManifest';
import { queueSceneArt } from '../graphics/SceneArtLoader';
import { i18n } from '../i18n/LocaleService';
import { narrationService, type NarrationCueId } from '../services/NarrationService';
import { createNarrationStatusBar } from '../ui/NarrationStatusBar';
import { createResearchSurface, ResearchButton } from '../ui/ResearchUi';

type MethodIndex = 0 | 1 | 2;

interface StepBox {
  readonly panel: Phaser.GameObjects.Graphics;
  readonly label: Phaser.GameObjects.Text;
}

const STAGE = { x: 74, y: 244, width: 850, height: 610 } as const;
const METHOD_KEYS = ['Vessel', 'Fixed', 'Sensor'] as const;
const FIXED_PROBE_SITE_X = [STAGE.x + 480, STAGE.x + 620, STAGE.x + 760] as const;
const FIXED_PROBE_DEPTHS = [260, 365, 485] as const;

/** Three-method teaching animation shared by the Chapter 2 story and debug preview. */
export class MonitoringMethodPrototypeScene extends Phaser.Scene {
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
  private stepBoxes: StepBox[] = [];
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
    narrationService.preload(['lab-demo-vessel', 'lab-demo-fixed', 'lab-demo-sensor']);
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
          glowTone: index === 0 ? 'gold' : 'none',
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
    this.runButton = new ResearchButton(this, 1780, 1015, 210, 84, i18n.t('lab.demoRun'), {
      tone: 'primary',
      glowTone: 'gold',
      allowDuringNarration: true,
      onPress: () => this.runCurrentMethod(),
    });
    this.nextButton = new ResearchButton(this, 1510, 1015, 300, 82, i18n.t('prototype.next'), {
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
    this.input.keyboard?.on('keydown-ONE', () => this.showMethod(0));
    this.input.keyboard?.on('keydown-TWO', () => this.showMethod(1));
    this.input.keyboard?.on('keydown-THREE', () => this.showMethod(2));
    this.input.keyboard?.on('keydown-LEFT', () => {
      this.showMethod(Math.max(0, this.methodIndex - 1) as MethodIndex);
    });
    this.input.keyboard?.on('keydown-RIGHT', () => {
      this.showMethod(Math.min(2, this.methodIndex + 1) as MethodIndex);
    });
    this.input.keyboard?.on('keydown-SPACE', () => this.runCurrentMethod());
  }

  private showMethod(index: MethodIndex, narrate = true): void {
    if (this.running) return;
    const furthest = this.visited.size === 0 ? 0 : Math.min(2, Math.max(...this.visited) + 1);
    if (this.inStory && index > furthest) return;
    narrationService.stop();
    this.clearTimers();
    this.methodIndex = index;
    this.runCompleted = false;
    this.methodRoot?.destroy(true);
    this.stepBoxes = [];
    this.clockLabel = null;
    this.resultLabel = null;
    this.timeCells = [];
    this.timeResult = null;
    this.methodRoot = this.add.container(0, 0);
    this.methodButtons.forEach((button, buttonIndex) => {
      const active = buttonIndex === index;
      button.setTone(active ? 'primary' : 'secondary');
      button.setEnabled(!this.inStory || buttonIndex <= furthest);
    });
    this.previousButton?.setEnabled(index > 0);
    this.nextButton
      ?.setText(index === 2 && this.inStory ? i18n.t('lab.demoSummary') : i18n.t('prototype.next'))
      .setTone('secondary')
      .setEnabled(index < 2 && this.visited.has(index));
    this.runButton?.setText(i18n.t('lab.demoRun')).setTone('primary').setEnabled(true);

    this.createOceanStage();
    this.createTimeBand();
    this.createStepStrip();
    this.createMethodVisual();
    if (narrate) this.playMethodNarration();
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
      ['recorded', 'recorded', 'gap'],
      ['recorded', 'recorded', 'lowOxygen'],
    ] as const;
    const state = results[method];
    this.timeCells.forEach((cell, index) => {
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
      cell.add(marker);
    });
    this.timeResult?.setText(i18n.t(`prototype.timeResult.${METHOD_KEYS[method].toLowerCase()}`));
  }

  private createStepStrip(): void {
    const root = this.requireMethodRoot();
    const stepSurface = createResearchSurface(this, 1412, 789, 884, 244, {
      fill: Palette.modalRaised,
      borderAlpha: 0.34,
      shadow: false,
    });
    root.add(stepSurface);
    const methodKey = METHOD_KEYS[this.methodIndex];

    for (let index = 0; index < 3; index += 1) {
      const x = 1000 + index * 286;
      const panel = this.add.graphics();
      const label = this.add
        .text(
          x + 132,
          785,
          `${index + 1}\n${i18n.t(`prototype.${methodKey.toLowerCase()}Step${index + 1}`)}`,
          {
            fontFamily: 'sans-serif',
            fontSize: '18px',
            color: Palette.textMuted,
            fontStyle: 'bold',
            align: 'center',
            wordWrap: { width: 226, useAdvancedWrap: true },
            lineSpacing: 5,
          },
        )
        .setOrigin(0.5);
      root.add([panel, label]);
      this.stepBoxes.push({ panel, label });
      this.paintStep(index, false);
    }
    this.resultLabel = this.add
      .text(1412, 916, i18n.t('prototype.pressRun'), {
        fontFamily: 'sans-serif',
        fontSize: '22px',
        color: '#9bc1d2',
        align: 'center',
        wordWrap: { width: 820, useAdvancedWrap: true },
      })
      .setOrigin(0.5);
    root.add(this.resultLabel);
  }

  private createMethodVisual(): void {
    if (this.methodIndex === 0) this.createVesselVisual();
    else if (this.methodIndex === 1) this.createFixedVisual();
    else this.createSensorVisual();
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
    if (this.running || narrationService.isPlaying()) return;
    if (this.runCompleted) {
      const currentMethod = this.methodIndex;
      this.showMethod(currentMethod, false);
      this.runCurrentMethod();
      return;
    }
    this.running = true;
    this.runButton?.setText(i18n.t('lab.demoRunning')).setEnabled(false);
    this.previousButton?.setEnabled(false);
    this.nextButton?.setEnabled(false);
    this.methodButtons.forEach((button) => button.setEnabled(false));
    this.resultLabel?.setText(i18n.t('prototype.watchSteps')).setColor('#f3d777');
    this.stepBoxes.forEach((_step, index) => this.paintStep(index, false));
    this.animateClock();
    if (this.methodIndex === 0) this.animateVessel();
    else if (this.methodIndex === 1) this.animateFixedProbe();
    else this.animateSensorNetwork();
  }

  private animateClock(): void {
    const counter = { hour: 0 };
    this.tweens.add({
      targets: counter,
      hour: 24,
      duration: 5200,
      ease: 'Linear',
      onUpdate: () => {
        const hour = Math.min(24, Math.floor(counter.hour));
        this.clockLabel?.setText(`${String(hour).padStart(2, '0')}:00 / 24:00`);
      },
    });
  }

  private animateVessel(): void {
    const root = this.requireMethodRoot();
    const ship = this.createResearchVessel(STAGE.x + 480, STAGE.y + 145).setAlpha(0);
    const cable = this.add
      .rectangle(ship.x + 64, ship.y + 34, 4, 330, Palette.gold, 0.9)
      .setOrigin(0.5, 0)
      .setScale(1, 0);
    const bottle = this.add
      .rectangle(ship.x + 64, ship.y + 38, 24, 42, Palette.gold, 1)
      .setStrokeStyle(2, 0xffffff, 0.8)
      .setAlpha(0);
    root.add([ship, cable, bottle]);
    this.activateStep(0);
    this.tweens.add({ targets: ship, alpha: 1, x: ship.x + 95, duration: 700 });
    this.schedule(800, () => {
      this.activateStep(1);
      const sampleX = ship.x + 64;
      cable.setX(sampleX);
      bottle.setX(sampleX).setAlpha(1);
      this.tweens.add({ targets: cable, scaleY: 1, duration: 1700, ease: 'Sine.Out' });
      this.tweens.add({ targets: bottle, y: STAGE.y + 515, duration: 1700, ease: 'Sine.Out' });
      [STAGE.y + 190, STAGE.y + 340, STAGE.y + 490].forEach((y, index) => {
        this.schedule(1150 + index * 520, () => this.flashReading(STAGE.x + 650, y));
      });
    });
    this.schedule(2950, () => {
      this.activateStep(2);
      this.showTimeResult(0);
      this.resultLabel?.setText(i18n.t('prototype.vesselResult')).setColor('#f3d777');
    });
    this.schedule(5400, () => this.finishRun());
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
    const probes = FIXED_PROBE_SITE_X.map((x, index) =>
      this.add
        .rectangle(x, STAGE.y + (FIXED_PROBE_DEPTHS[index] ?? 485), 34, 68, Palette.accentSoft, 1)
        .setStrokeStyle(3, 0xffffff, 0.8)
        .setAlpha(0),
    );
    const tethers = FIXED_PROBE_SITE_X.map((x, index) =>
      this.add
        .rectangle(
          x,
          STAGE.y + 120,
          4,
          (FIXED_PROBE_DEPTHS[index] ?? 485) - 120,
          Palette.accentSoft,
          0.72,
        )
        .setOrigin(0.5, 0)
        .setScale(1, 0),
    );
    const buoys = FIXED_PROBE_SITE_X.map((x) =>
      this.createFixedBuoy(x, STAGE.y + 112)
        .setAlpha(0)
        .setScale(0.7),
    );
    root.add([...tethers, ...probes, ...buoys]);
    this.activateStep(0);
    tethers.forEach((tether, index) => {
      this.tweens.add({
        targets: tether,
        scaleY: 1,
        duration: 850,
        delay: index * 160,
        ease: 'Sine.Out',
      });
    });
    probes.forEach((probe, index) => {
      this.tweens.add({ targets: probe, alpha: 1, duration: 420, delay: 420 + index * 160 });
    });
    buoys.forEach((buoy, index) => {
      this.tweens.add({
        targets: buoy,
        alpha: 1,
        scale: 1,
        duration: 420,
        delay: 240 + index * 160,
        ease: 'Back.Out',
      });
    });
    this.schedule(1100, () => {
      this.activateStep(1);
      probes.forEach((probe) => {
        this.createPulse(probe.x, probe.y, Palette.accentSoft, 2600);
      });
    });
    this.schedule(1850, () => {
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
    });
    probes.forEach((probe, probeIndex) => {
      for (let spotIndex = 0; spotIndex < 6; spotIndex += 1) {
        this.schedule(1850 + probeIndex * 170 + spotIndex * 150, () => {
          const spot = this.add.circle(
            probe.x + ((spotIndex % 3) - 1) * 11,
            probe.y - 24 + Math.floor(spotIndex / 3) * 25,
            5 + ((probeIndex + spotIndex) % 2) * 2,
            0x79bd68,
            0.92,
          );
          root.add(spot);
        });
      }
    });
    buoys.forEach((buoy, index) => {
      this.tweens.add({
        targets: buoy,
        y: buoy.y + 4,
        duration: 850 + index * 90,
        yoyo: true,
        repeat: 4,
        ease: 'Sine.InOut',
      });
    });
    this.schedule(3150, () => {
      this.activateStep(2);
      this.showTimeResult(1);
      this.resultLabel?.setText(i18n.t('prototype.fixedResult')).setColor('#f3d777');
      probes.forEach((probe) => probe.setFillStyle(Palette.gold, 1));
    });
    this.schedule(5400, () => this.finishRun());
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
    const productX = STAGE.x + 610;
    const productY = STAGE.y + 120;
    const nodePositions = [
      { x: STAGE.x + 650, y: STAGE.y + 190 },
      { x: STAGE.x + 720, y: STAGE.y + 340 },
      { x: STAGE.x + 650, y: STAGE.y + 490 },
    ] as const;
    root.add(
      this.add.rectangle(productX, productY, 155, 42, 0x143e50).setStrokeStyle(2, Palette.accent),
    );
    root.add(
      this.add
        .text(productX, productY, i18n.t('prototype.recordHub'), {
          fontFamily: 'sans-serif',
          fontSize: '20px',
          color: '#e5fbf6',
        })
        .setOrigin(0.5),
    );
    root.add(
      this.add
        .text(STAGE.x + 440, STAGE.y + 565, i18n.t('prototype.sensorSchematic'), {
          fontFamily: 'sans-serif',
          fontSize: '18px',
          color: '#a9cbd0',
        })
        .setOrigin(0.5),
    );
    const links = this.add.graphics();
    links.lineStyle(3, Palette.accentSoft, 0.55);
    root.add(links);
    this.activateStep(0);
    nodePositions.forEach((position, index) => {
      this.schedule(450 + index * 360, () => {
        links.lineBetween(productX, productY, position.x, position.y);
        const node = this.add.container(position.x, STAGE.y + 160);
        node.add(this.add.rectangle(0, 0, 35, 58, 0x123c50).setStrokeStyle(2, 0xd8fff8));
        const film = this.add.rectangle(0, 15, 25, 14, Palette.accent);
        node.add(film);
        root.add(node);
        this.tweens.add({ targets: node, y: position.y, duration: 650, ease: 'Sine.Out' });
        this.tweens.add({
          targets: film,
          alpha: 0.35,
          duration: 400,
          yoyo: true,
          repeat: 4,
          delay: 650,
        });
        this.schedule(1200, () => {
          const packet = this.add.circle(position.x, position.y, 6, Palette.gold);
          root.add(packet);
          this.tweens.add({
            targets: packet,
            x: productX,
            y: productY,
            duration: 650,
            repeat: 2,
            repeatDelay: 200,
            onComplete: () => packet.destroy(),
          });
        });
        this.createPulse(position.x, position.y, Palette.accentSoft, 3100 - index * 240);
      });
    });
    this.schedule(1750, () => {
      this.activateStep(1);
      const uvRing = this.add
        .circle(STAGE.x + 650, STAGE.y + 490, 30, 0x000000, 0)
        .setStrokeStyle(7, 0x9b7dff, 0.9);
      root.add(uvRing);
      this.tweens.add({
        targets: uvRing,
        scale: 1.35,
        alpha: 0.05,
        duration: 1200,
        repeat: 1,
        onComplete: () => uvRing.destroy(),
      });
      const callout = this.add
        .text(
          STAGE.x + 400,
          STAGE.y + 525,
          `${i18n.t('lab.demoSensorUv')}  ·  ${i18n.t('lab.demoSensorFilm')}`,
          {
            fontFamily: 'sans-serif',
            fontSize: '17px',
            color: '#dcd4ff',
            backgroundColor: '#11152add',
            padding: { x: 10, y: 6 },
          },
        )
        .setOrigin(0.5);
      root.add(callout);
    });
    this.schedule(3050, () => {
      this.activateStep(2);
      this.showTimeResult(2);
      this.resultLabel?.setText(i18n.t('prototype.sensorResult')).setColor('#aaf2bb');
    });
    this.schedule(5400, () => this.finishRun());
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
    this.stepBoxes.forEach((_step, stepIndex) => this.paintStep(stepIndex, stepIndex <= index));
  }

  private paintStep(index: number, active: boolean): void {
    const step = this.stepBoxes[index];
    if (step === undefined) return;
    const x = 1000 + index * 286;
    step.panel.clear();
    step.panel.fillStyle(active ? Palette.accentDark : Palette.card, active ? 0.94 : 0.72);
    step.panel.fillRoundedRect(x, 718, 264, 134, 18);
    step.panel.lineStyle(2, active ? Palette.gold : Palette.accentSoft, active ? 0.95 : 0.24);
    step.panel.strokeRoundedRect(x, 718, 264, 134, 18);
    step.label.setColor(active ? '#f7f0cf' : Palette.textMuted);
  }

  private finishRun(): void {
    this.running = false;
    this.runCompleted = true;
    this.visited.add(this.methodIndex);
    this.runButton?.setText(i18n.t('prototype.replay')).setEnabled(true);
    this.runButton?.setTone('secondary');
    this.nextButton?.setTone('primary');
    this.previousButton?.setEnabled(this.methodIndex > 0);
    this.nextButton?.setEnabled(this.methodIndex < 2 || this.inStory);
    this.methodButtons.forEach((button, index) =>
      button.setEnabled(!this.inStory || index <= Math.max(...this.visited) + 1),
    );
  }

  private playMethodNarration(): void {
    if (!this.inStory) return;
    const cues = ['lab-demo-vessel', 'lab-demo-fixed', 'lab-demo-sensor'] as const;
    const cue: NarrationCueId | undefined = cues[this.methodIndex];
    if (cue === undefined) return;
    this.runButton?.setEnabled(false);
    const unlock = (): void => {
      this.stepBoxes.forEach((_step, index) => this.paintStep(index, false));
      this.runButton?.setEnabled(true);
    };
    const accepted = narrationService.play(cue, {
      automatic: true,
      automaticKey: `method-story-${this.methodIndex}-${this.visited.size}`,
      onProgress: (progress) => {
        const spokenStep = Math.min(2, Math.floor(progress * 3));
        this.stepBoxes.forEach((_step, index) => this.paintStep(index, index === spokenStep));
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
