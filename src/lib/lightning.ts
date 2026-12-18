import type { Rgb } from '@/lib/color';
import type { Point, Size } from '@/lib/geometry';
import { randomBetween, randomItem } from '@/lib/number';
import { createBolt } from '@/lib/bolt';

type LightningStyle = {
  glowRgb: Rgb;
  roughness: number;
  maxForks: number;
  brightness: number;
};

type Strike = {
  from: Point;
  to: Point;
  power: number;
  startedAt: number;
  duration: number;
  reshapeAt: number;
  bolts: Point[][];
};

type Stroke = {
  width: number;
  alpha: number;
  rgb?: Rgb;
};

const MAX_STRIKES = 14;
const RESHAPE_INTERVAL_MS = 38;
const STRIKE_DURATION_MS = { shortest: 110, longest: 300 } as const;
const FORK_SPREAD_RADIANS = 1.1;
const FORK_MIN_LENGTH = 14;
const FORK_REACH_PER_CANVAS_WIDTH = 0.06;
const FORK_ROUGHNESS = 0.4;
const MAX_PIXEL_RATIO = 2;
const FORK_WIDTH = 0.55;
const WHITE_HOT_RGB = [255, 248, 232] as const;

const STROKE_LAYERS: readonly Stroke[] = [
  { width: 9, alpha: 0.13 },
  { width: 3.6, alpha: 0.5 },
  { width: 1.2, alpha: 1, rgb: WHITE_HOT_RGB },
];

export class Lightning {
  readonly #canvas: HTMLCanvasElement;
  readonly #context: CanvasRenderingContext2D;
  readonly #getStyle: () => LightningStyle;
  #size: Size = { width: 0, height: 0 };
  #strikes: Strike[] = [];
  #frame = 0;

  constructor(canvas: HTMLCanvasElement, getStyle: () => LightningStyle) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    this.#canvas = canvas;
    this.#context = context;
    this.#getStyle = getStyle;
  }

  resize(size: Size): void {
    const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio);
    this.#size = size;
    this.#canvas.width = size.width * ratio;
    this.#canvas.height = size.height * ratio;
    this.#context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  strike(from: Point, to: Point, power: number): void {
    if (this.#strikes.length >= MAX_STRIKES) return;
    this.#strikes.push({
      from,
      to,
      power,
      startedAt: performance.now(),
      duration: randomBetween(STRIKE_DURATION_MS.shortest, STRIKE_DURATION_MS.longest),
      reshapeAt: 0,
      bolts: [],
    });
    this.#frame ||= requestAnimationFrame(this.#draw);
  }

  clear(): void {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#strikes = [];
    this.#context.clearRect(0, 0, this.#size.width, this.#size.height);
  }

  readonly #draw = (now: number): void => {
    const context = this.#context;
    const style = this.#getStyle();

    context.clearRect(0, 0, this.#size.width, this.#size.height);
    context.globalCompositeOperation = 'lighter';
    context.lineJoin = 'round';
    context.lineCap = 'round';

    this.#strikes = this.#strikes.filter((strike) => now - strike.startedAt < strike.duration);
    for (const strike of this.#strikes) {
      if (now >= strike.reshapeAt) {
        strike.bolts = this.#shapeBolts(strike, style);
        strike.reshapeAt = now + RESHAPE_INTERVAL_MS;
      }
      const fade = 1 - Math.max(0, now - strike.startedAt) / strike.duration;
      strike.bolts.forEach((bolt, index) => {
        const scale = strike.power * (index === 0 ? 1 : FORK_WIDTH);
        this.#stroke(bolt, scale, fade * style.brightness, style.glowRgb);
      });
    }

    this.#frame = this.#strikes.length ? requestAnimationFrame(this.#draw) : 0;
  };

  #shapeBolts({ from, to, power }: Strike, { roughness, maxForks }: LightningStyle): Point[][] {
    const main = createBolt(from, to, roughness);
    const heading = Math.atan2(to.y - from.y, to.x - from.x);
    const forks = Array.from({ length: Math.round(Math.random() * maxForks * power) }, () => {
      const start = randomItem(main) ?? from;
      const angle = heading + randomBetween(-FORK_SPREAD_RADIANS, FORK_SPREAD_RADIANS);
      const length = randomBetween(
        FORK_MIN_LENGTH,
        FORK_MIN_LENGTH + this.#size.width * FORK_REACH_PER_CANVAS_WIDTH,
      );
      const end = { x: start.x + Math.cos(angle) * length, y: start.y + Math.sin(angle) * length };
      return createBolt(start, end, FORK_ROUGHNESS);
    });
    return [main, ...forks];
  }

  #stroke(points: Point[], scale: number, alpha: number, glowRgb: Rgb): void {
    const path = new Path2D();
    points.forEach(({ x, y }) => path.lineTo(x, y));
    for (const stroke of STROKE_LAYERS) {
      const rgb = stroke.rgb ?? glowRgb;
      this.#context.lineWidth = stroke.width * scale;
      this.#context.strokeStyle = `rgb(${rgb.join(' ')} / ${stroke.alpha * alpha})`;
      this.#context.stroke(path);
    }
  }
}
