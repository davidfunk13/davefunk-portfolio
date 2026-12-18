import { logoSize, logoTips } from '@/config/logo';
import { byDistance, distance, fitPoints, type Box, type Point, type Size } from '@/lib/geometry';
import { randomBetween, randomItem } from '@/lib/number';
import { cancelTimers, stagger } from '@/lib/timing';

type StrikeSurface = {
  resize: (size: Size) => void;
  strike: (from: Point, to: Point, power: number) => void;
  clear: () => void;
};

const TIP_REACH_PER_GRILLE_WIDTH = 0.34;
const POINTER_REACH_PER_GRILLE_WIDTH = 0.2;
const FRAME_STRIKE_CHANCE = 0.3;
const BURST_SPACING_MS = 42;
const BURST_POWER = 1.5;
const POINTER_STRIKE_POWER = 0.9;
const TAP_STRIKE_POWER = 1.3;
const IDLE_POWER = { silent: 0.7, perDrive: 0.5 } as const;
const IDLE_GAP_MS = { shortest: 260, longest: 1760 } as const;
const IDLE_PACE = { silent: 0.25, perDrive: 1.6 } as const;
const FRAME_DRIFT_PER_GRILLE_WIDTH = 0.06;

export class LogoStorm {
  readonly #lightning: StrikeSurface;
  #grilleSize: Size = { width: 0, height: 0 };
  #tips: Point[] = [];
  #idleTimer = 0;
  #burstTimers: number[] = [];

  constructor(lightning: StrikeSurface) {
    this.#lightning = lightning;
  }

  layout(grilleSize: Size, logoBoxInGrille: Box): void {
    this.#grilleSize = grilleSize;
    this.#tips = fitPoints(logoTips, logoSize, logoBoxInGrille);
    this.#lightning.resize(grilleSize);
  }

  start(getDrive: () => number): void {
    window.clearTimeout(this.#idleTimer);
    const drive = getDrive();
    if (drive > 0) this.#strikeAnywhere(IDLE_POWER.silent + drive * IDLE_POWER.perDrive);
    const delay =
      randomBetween(IDLE_GAP_MS.shortest, IDLE_GAP_MS.longest) /
      (IDLE_PACE.silent + drive * IDLE_PACE.perDrive);
    this.#idleTimer = window.setTimeout(() => this.start(getDrive), delay);
  }

  stop(): void {
    window.clearTimeout(this.#idleTimer);
    cancelTimers(this.#burstTimers);
    this.#burstTimers = [];
    this.#lightning.clear();
  }

  burst(count: number, delay = 0): void {
    this.#burstTimers.push(
      ...stagger(count, BURST_SPACING_MS, () => this.#strikeAnywhere(BURST_POWER), delay),
    );
  }

  reachFor(point: Point): void {
    const [closestTip] = byDistance(point, this.#tips);
    if (!closestTip) return;
    if (distance(closestTip, point) >= this.#grilleSize.width * POINTER_REACH_PER_GRILLE_WIDTH)
      return;
    this.#lightning.strike(closestTip, point, POINTER_STRIKE_POWER);
  }

  converge(point: Point, tipCount: number): void {
    for (const tip of byDistance(point, this.#tips).slice(0, tipCount)) {
      this.#lightning.strike(tip, point, TAP_STRIKE_POWER);
    }
  }

  #strikeAnywhere(power: number): void {
    const from = randomItem(this.#tips);
    if (!from) return;
    const inReach = this.#tips.filter(
      (tip) =>
        tip !== from && distance(tip, from) < this.#grilleSize.width * TIP_REACH_PER_GRILLE_WIDTH,
    );
    const toTip = Math.random() < FRAME_STRIKE_CHANCE ? undefined : randomItem(inReach);
    this.#lightning.strike(from, toTip ?? this.#pointOnFrame(from), power);
  }

  #pointOnFrame({ x, y }: Point): Point {
    const { width, height } = this.#grilleSize;
    return {
      x: x + randomBetween(-FRAME_DRIFT_PER_GRILLE_WIDTH, FRAME_DRIFT_PER_GRILLE_WIDTH) * width,
      y: y < height / 2 ? 0 : height,
    };
  }
}
