import Phaser from 'phaser';
import { Palette } from '../config/constants';

export interface NarrationMarkerRegion {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface NarrationMarkerOptions {
  readonly color?: number;
  readonly depth?: number;
  readonly paddingX?: number;
  readonly paddingY?: number;
}

type AlphaVisibleObject = Phaser.GameObjects.GameObject & {
  setAlpha(value: number): unknown;
  setVisible(value: boolean): unknown;
};

export interface NarrationHighlightSequence {
  readonly targets: readonly AlphaVisibleObject[];
  start(): void;
  setProgress(progress: number): void;
  stop(hideWhenIdle?: boolean): void;
  destroy(): void;
}

/** One rendered text line, expressed in world coordinates. */
export interface NarrationLineBand {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly text: string;
}

const intersectsRegion = (bounds: Phaser.Geom.Rectangle, region: NarrationMarkerRegion): boolean =>
  Phaser.Geom.Intersects.RectangleToRectangle(
    bounds,
    new Phaser.Geom.Rectangle(
      region.x - region.width / 2,
      region.y - region.height / 2,
      region.width,
      region.height,
    ),
  );

/**
 * Collect visible text inside a narrated region. This lets existing teaching
 * screens keep their layout while the spoken copy receives a marker-style
 * highlight instead of one large flashing frame.
 */
export function collectNarrationTextTargets(
  root: Phaser.GameObjects.Container,
  region: NarrationMarkerRegion,
): Phaser.GameObjects.Text[] {
  const targets: Phaser.GameObjects.Text[] = [];
  const visit = (object: Phaser.GameObjects.GameObject): void => {
    if (object instanceof Phaser.GameObjects.Text) {
      if (object.visible && object.text.trim().length > 0 && intersectsRegion(object.getBounds(), region)) {
        targets.push(object);
      }
      return;
    }
    if (object instanceof Phaser.GameObjects.Container) object.list.forEach(visit);
  };
  root.list.forEach(visit);
  return targets;
}

/**
 * Split one Text object into the lines Phaser actually renders, in world
 * coordinates. The maths mirrors Phaser's own text layout (see
 * `GetTextSize`): line height is the font size plus stroke, extra
 * `lineSpacing` is inserted between lines, and each line is positioned by the
 * style's alignment. This is what turns a wrapped paragraph from one big
 * block into one marker band per line, on every screen size.
 */
export function collectNarrationLineBands(target: Phaser.GameObjects.Text): NarrationLineBand[] {
  const lines = target.getWrappedText();
  if (lines.length === 0) return [];

  const style = target.style;
  const padding = target.padding;
  const paddingLeft = padding.left ?? 0;
  const paddingTop = padding.top ?? 0;
  const stroke = style.strokeThickness ?? 0;
  const metrics = target.getTextMetrics();
  const lineHeight = metrics.fontSize + stroke;
  const lineSpacing = target.lineSpacing;
  const contentWidth = Math.max(1, target.width - paddingLeft - (padding.right ?? 0));

  // getBounds() already accounts for the object's own scale plus any parent
  // container transform, so a proportional mapping keeps bands aligned even
  // when a card is scaled or the canvas is resized.
  const bounds = target.getBounds();
  const ratioX = target.width > 0 ? bounds.width / target.width : 1;
  const ratioY = target.height > 0 ? bounds.height / target.height : 1;

  style.syncFont(target.canvas, target.context);
  const context = target.context;
  // Phaser measures a trailing space into every wrapped line; mirror that so
  // centred and right-aligned bands stay put.
  const spaceWidth = style.wordWrapWidth === null ? 0 : context.measureText(' ').width;

  const bands: NarrationLineBand[] = [];
  lines.forEach((line, index) => {
    if (line.trim().length === 0) return;
    const inkWidth = Math.max(1, context.measureText(line).width - spaceWidth);
    const alignOffset =
      style.align === 'right'
        ? contentWidth - inkWidth
        : style.align === 'center'
          ? (contentWidth - inkWidth) / 2
          : 0;
    const localX = paddingLeft + stroke / 2 + Math.max(0, alignOffset);
    const localY = paddingTop + stroke / 2 + index * (lineHeight + lineSpacing);
    bands.push({
      x: bounds.x + localX * ratioX,
      y: bounds.y + localY * ratioY,
      width: inkWidth * ratioX,
      height: lineHeight * ratioY,
      text: line,
    });
  });
  return bands;
}

/** Draw one translucent yellow marker band behind a single rendered line. */
function drawMarkerBand(
  marker: Phaser.GameObjects.Graphics,
  band: NarrationLineBand,
  color: number,
  paddingX: number,
  paddingY: number,
): void {
  const x = band.x - paddingX;
  const y = band.y - paddingY;
  const width = Math.max(30, band.width + paddingX * 2);
  const height = Math.max(24, band.height + paddingY * 2);
  const radius = Math.min(10, Math.max(5, height * 0.18));

  // Two inexpensive passes resemble a soft marker/glow without a WebGL
  // post-processing filter, which keeps the effect stable on iPad Safari.
  marker.fillStyle(color, 0.08);
  marker.fillRoundedRect(x - 4, y - 3, width + 8, height + 6, radius + 3);
  marker.fillStyle(color, 0.28);
  marker.fillRoundedRect(x, y, width, height, radius);
}

function createBandMarker(
  scene: Phaser.Scene,
  band: NarrationLineBand,
  options: NarrationMarkerOptions,
): Phaser.GameObjects.Graphics {
  const marker = scene.add.graphics().setVisible(false);
  if (options.depth !== undefined) marker.setDepth(options.depth);
  drawMarkerBand(
    marker,
    band,
    options.color ?? Palette.gold,
    options.paddingX ?? 8,
    options.paddingY ?? 4,
  );
  return marker;
}

/** Draw translucent yellow marker bands directly behind narrated text lines. */
export function createNarrationTextMarker(
  scene: Phaser.Scene,
  targets: readonly Phaser.GameObjects.Text[],
  options: NarrationMarkerOptions = {},
): Phaser.GameObjects.Graphics {
  const marker = scene.add.graphics().setVisible(false);
  if (options.depth !== undefined) marker.setDepth(options.depth);
  const color = options.color ?? Palette.gold;
  const paddingX = options.paddingX ?? 8;
  const paddingY = options.paddingY ?? 4;
  for (const target of targets) {
    for (const band of collectNarrationLineBands(target)) {
      drawMarkerBand(marker, band, color, paddingX, paddingY);
    }
  }
  return marker;
}

/** Create marker bands for every visible text object inside a narrated region. */
export function createNarrationRegionMarker(
  scene: Phaser.Scene,
  root: Phaser.GameObjects.Container,
  region: NarrationMarkerRegion,
  options: NarrationMarkerOptions = {},
): Phaser.GameObjects.Graphics {
  return createNarrationTextMarker(scene, collectNarrationTextTargets(root, region), options);
}

/**
 * Start the narration emphasis. The band breathes only a few percent so the
 * reader follows the moving line instead of a large blinking block.
 */
export function startNarrationHighlight(
  scene: Phaser.Scene,
  target: AlphaVisibleObject,
): Phaser.Tweens.Tween {
  scene.tweens.killTweensOf(target);
  target.setVisible(true);
  target.setAlpha(0.92);
  return scene.tweens.add({
    targets: target,
    alpha: { from: 0.92, to: 1 },
    duration: 1400,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
}

/** Stop narration emphasis without accidentally hiding an interactive target. */
export function stopNarrationHighlight(
  scene: Phaser.Scene,
  target: AlphaVisibleObject,
  hideWhenIdle: boolean,
): void {
  scene.tweens.killTweensOf(target);
  target.setAlpha(1);
  if (hideWhenIdle) target.setVisible(false);
}

/**
 * Advance through highlight targets using real narration progress. Only the
 * currently spoken line is visible; the previous line is turned off first.
 */
export function createNarrationHighlightSequence(
  scene: Phaser.Scene,
  targets: readonly AlphaVisibleObject[],
  weights: readonly number[] = [],
): NarrationHighlightSequence {
  const safeWeights = targets.map((_, index) => Math.max(1, weights[index] ?? 1));
  const totalWeight = safeWeights.reduce((sum, weight) => sum + weight, 0);
  let activeIndex = -1;

  const show = (nextIndex: number): void => {
    if (targets.length === 0 || nextIndex === activeIndex) return;
    if (activeIndex >= 0) stopNarrationHighlight(scene, targets[activeIndex]!, true);
    activeIndex = Phaser.Math.Clamp(nextIndex, 0, targets.length - 1);
    startNarrationHighlight(scene, targets[activeIndex]!);
  };

  const setProgress = (progress: number): void => {
    if (targets.length === 0) return;
    const position = Phaser.Math.Clamp(progress, 0, 0.999999) * totalWeight;
    let accumulated = 0;
    for (let index = 0; index < safeWeights.length; index += 1) {
      accumulated += safeWeights[index]!;
      if (position < accumulated) {
        show(index);
        return;
      }
    }
    show(targets.length - 1);
  };

  const stop = (hideWhenIdle = true): void => {
    targets.forEach((target) => stopNarrationHighlight(scene, target, hideWhenIdle));
    activeIndex = -1;
  };

  return {
    targets,
    start: () => show(0),
    setProgress,
    stop,
    destroy: () => {
      stop(true);
      targets.forEach((target) => target.destroy());
    },
  };
}

/**
 * Create one marker band per rendered text line, ordered as it is spoken:
 * text objects in the given order, and each object's wrapped lines top to
 * bottom. Weights follow line length so the pen travels with the voice.
 */
export function createNarrationTextSequence(
  scene: Phaser.Scene,
  groups: readonly (readonly Phaser.GameObjects.Text[])[],
  options: NarrationMarkerOptions = {},
): NarrationHighlightSequence {
  const markers: Phaser.GameObjects.Graphics[] = [];
  const weights: number[] = [];
  for (const group of groups) {
    for (const target of group) {
      for (const band of collectNarrationLineBands(target)) {
        markers.push(createBandMarker(scene, band, options));
        weights.push(Math.max(2, band.text.trim().length));
      }
    }
  }
  return createNarrationHighlightSequence(scene, markers, weights);
}
