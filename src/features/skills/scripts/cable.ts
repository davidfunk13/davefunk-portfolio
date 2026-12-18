import { requireElement } from '@/lib/dom';
import {
  ORIGIN,
  between,
  centerOf,
  distance,
  relativeTo,
  withinReach,
  type Point,
} from '@/lib/geometry';
import { prefersReducedMotion } from '@/lib/motion';
import { clamp, randomBetween } from '@/lib/number';
import {
  createRope,
  ropeLength,
  settleRope,
  stepRope,
  whipRope,
  type Rope,
  type RopeForces,
  type Walls,
} from '@/lib/rope';

type Hold = 'docked' | 'loose' | 'dragged' | 'recalled';

const SEGMENT_LENGTH = 14;
const MOST_SEGMENTS = 56;
const SLACK = 1.05;
const ANCHOR_OVERHANG = 24;
const FLOOR_INSET = 9;
const GRAVITY = 0.55;
const DRAG = 0.985;
const FLOOR_GRIP = 0.14;
const STEP_MS = 1000 / 60;
const MOST_STEPS_PER_FRAME = 3;
const CALM = { movement: 0.12, forSteps: 30, mostSteps: 600 } as const;
const LONGEST_FLOP_STEPS = 300;
const LONGEST_DROP_TO_FLOOR = 520;
const SIDE_HOOK_DROP = 150;
const SNAP_RADIUS = 34;
const RECALL_PULL = 0.2;
const DOCK_DISTANCE = 1.5;
const YANK = { sidewaysLeast: -2, sidewaysMost: 17, upLeast: 2, upMost: 12 } as const;
const STIFFNESS = 0.3;
const WALL_INSET = 14;
const HALFWAY = 0.5;
const END = -1;
const ANCHOR = 0;
const PRIMARY_BUTTON = 0;

const write = ({ x, y }: Point): string => `${x.toFixed(1)} ${y.toFixed(1)}`;

function toCurve(points: readonly Point[]): string {
  const [first, ...rest] = points;
  const last = points.at(END);
  if (!first || !last) return '';
  const bends = rest.slice(0, -1).map((point, index) => {
    const next = rest[index + 1] ?? point;
    return `Q${write(point)} ${write(between(point, next, HALFWAY))}`;
  });
  return `M${write(first)}${bends.join('')}L${write(last)}`;
}

export class Cable {
  readonly #stage: HTMLElement;
  readonly #jack: Element;
  readonly #strands: readonly SVGPathElement[];
  readonly #plug: SVGGElement;
  readonly #grip: HTMLElement;
  readonly #onDock: () => void;
  #rope: Rope = createRope(ORIGIN, ORIGIN, SEGMENT_LENGTH, SEGMENT_LENGTH);
  #jackPoint: Point = ORIGIN;
  #anchorPoint: Point = ORIGIN;
  #walls: Walls = { left: 0, right: 0 };
  #plugPoint: Point = ORIGIN;
  #hold: Hold = 'docked';
  #frame = 0;
  #lastFrameAt = 0;
  #calmSteps = 0;
  #restingSteps = 0;
  #owedMs = 0;
  #floorY = 0;
  #layoutIsStale = false;

  constructor(stage: HTMLElement, jack: Element, onDock: () => void, signal: AbortSignal) {
    this.#stage = stage;
    this.#jack = jack;
    this.#strands = [...stage.querySelectorAll<SVGPathElement>('[data-strand]')];
    this.#plug = requireElement<SVGGElement>(stage, '[data-plug]');
    this.#grip = requireElement<HTMLElement>(stage, '[data-grip]');
    this.#onDock = onDock;
    this.#setHold('docked');

    const resize = new ResizeObserver(() => this.#layOut());
    resize.observe(stage);
    this.#grip.addEventListener('pointerdown', this.#grab, { signal });
    this.#grip.addEventListener('pointermove', this.#carry, { signal });
    this.#grip.addEventListener('pointerup', this.#drop, { signal });
    this.#grip.addEventListener('pointercancel', this.#drop, { signal });
    this.#grip.addEventListener('lostpointercapture', this.#drop, { signal });
    signal.addEventListener('abort', () => {
      resize.disconnect();
      this.#sleep();
    });
  }

  release(): void {
    this.#setHold('loose');
    whipRope(this.#rope, {
      x: randomBetween(YANK.sidewaysLeast, YANK.sidewaysMost),
      y: -randomBetween(YANK.upLeast, YANK.upMost),
    });
    this.#run();
  }

  recall(): void {
    this.#plugPoint = this.#rope.points.at(END) ?? this.#jackPoint;
    this.#setHold('recalled');
    this.#run();
  }

  #layOut(): void {
    if (this.#hold === 'dragged') {
      this.#layoutIsStale = true;
      return;
    }
    const frame = this.#stage.getBoundingClientRect();
    this.#layoutIsStale = false;
    this.#floorY = frame.height - FLOOR_INSET;
    this.#jackPoint = relativeTo(frame, centerOf(this.#jack.getBoundingClientRect()));
    this.#anchorPoint = { x: -ANCHOR_OVERHANG, y: this.#anchorHeight() };
    this.#walls = { left: WALL_INSET, right: frame.width - WALL_INSET };
    const reach = distance(this.#anchorPoint, this.#jackPoint) * SLACK;
    this.#rope = createRope(
      this.#anchorPoint,
      this.#jackPoint,
      reach,
      Math.max(SEGMENT_LENGTH, reach / MOST_SEGMENTS),
    );
    if (this.#hold !== 'docked') this.#setHold('loose');
    this.#run();
  }

  #anchorHeight(): number {
    const dropToFloor = this.#floorY - this.#jackPoint.y;
    return dropToFloor > LONGEST_DROP_TO_FLOOR ? this.#jackPoint.y + SIDE_HOOK_DROP : this.#floorY;
  }

  #run(): void {
    if (prefersReducedMotion() && this.#hold !== 'dragged') {
      this.#settle();
      return;
    }
    this.#calmSteps = 0;
    this.#restingSteps = 0;
    this.#frame ||= requestAnimationFrame(this.#tick);
  }

  #settle(): void {
    if (this.#hold === 'recalled') this.#dock();
    settleRope(this.#rope, this.#forces, CALM);
    this.#draw();
    this.#sleep();
  }

  #sleep(): void {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#lastFrameAt = 0;
    this.#owedMs = 0;
  }

  readonly #tick = (now: number): void => {
    const elapsed = this.#lastFrameAt ? now - this.#lastFrameAt : STEP_MS;
    this.#owedMs = Math.min(this.#owedMs + elapsed, MOST_STEPS_PER_FRAME * STEP_MS);
    this.#lastFrameAt = now;

    for (; this.#owedMs >= STEP_MS; this.#owedMs -= STEP_MS) this.#step();
    this.#draw();

    const settled = this.#calmSteps >= CALM.forSteps || this.#restingSteps >= LONGEST_FLOP_STEPS;
    if (settled) {
      this.#sleep();
      return;
    }
    this.#frame = requestAnimationFrame(this.#tick);
  };

  #step(): void {
    this.#reelIn();
    const movement = stepRope(this.#rope, this.#forces);
    const resting = this.#hold === 'docked' || this.#hold === 'loose';
    this.#calmSteps = resting && movement < CALM.movement ? this.#calmSteps + 1 : 0;
    this.#restingSteps = resting ? this.#restingSteps + 1 : 0;
  }

  #reelIn(): void {
    if (this.#hold !== 'recalled') return;
    this.#plugPoint = between(this.#plugPoint, this.#jackPoint, RECALL_PULL);
    if (distance(this.#plugPoint, this.#jackPoint) < DOCK_DISTANCE) this.#dock();
  }

  #dock(): void {
    this.#setHold('docked');
    this.#onDock();
  }

  get #forces(): RopeForces {
    const end = this.#rope.points.length - 1;
    const pins = new Map([[ANCHOR, this.#anchorPoint]]);
    if (this.#hold === 'docked') pins.set(end, this.#jackPoint);
    if (this.#hold === 'dragged' || this.#hold === 'recalled') pins.set(end, this.#plugPoint);
    return {
      gravity: GRAVITY,
      drag: DRAG,
      floorY: this.#floorY,
      floorGrip: FLOOR_GRIP,
      stiffness: STIFFNESS,
      walls: this.#walls,
      pins,
    };
  }

  #setHold(hold: Hold): void {
    this.#hold = hold;
    this.#stage.dataset['hold'] = hold;
  }

  #draw(): void {
    const { points } = this.#rope;
    const path = toCurve(points);
    this.#strands.forEach((strand) => strand.setAttribute('d', path));

    const tip = points.at(END);
    const neck = points.at(END - 1);
    if (!tip || !neck) return;
    const degrees = (Math.atan2(tip.y - neck.y, tip.x - neck.x) * 180) / Math.PI;
    this.#plug.setAttribute('transform', `translate(${write(tip)}) rotate(${degrees.toFixed(1)})`);
    this.#grip.style.setProperty('--tip', `${tip.x.toFixed(1)}px ${tip.y.toFixed(1)}px`);
  }

  #pointerPlace({ clientX, clientY }: PointerEvent): Point {
    const frame = this.#stage.getBoundingClientRect();
    const { x, y } = relativeTo(frame, { x: clientX, y: clientY });
    const inside = {
      x: clamp(x, this.#walls.left, this.#walls.right),
      y: clamp(y, 0, this.#floorY),
    };
    return withinReach(this.#anchorPoint, inside, ropeLength(this.#rope));
  }

  readonly #grab = (event: PointerEvent): void => {
    if (this.#hold !== 'loose' || event.button !== PRIMARY_BUTTON) return;
    this.#grip.setPointerCapture(event.pointerId);
    this.#plugPoint = this.#pointerPlace(event);
    this.#setHold('dragged');
    this.#run();
  };

  readonly #carry = (event: PointerEvent): void => {
    if (this.#hold === 'dragged') this.#plugPoint = this.#pointerPlace(event);
  };

  readonly #drop = (): void => {
    if (this.#hold !== 'dragged') return;
    const nearJack = distance(this.#plugPoint, this.#jackPoint) < SNAP_RADIUS;
    this.#setHold(nearJack ? 'recalled' : 'loose');
    if (this.#layoutIsStale) this.#layOut();
    this.#run();
  };
}
