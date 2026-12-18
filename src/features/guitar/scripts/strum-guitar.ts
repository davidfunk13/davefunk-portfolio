import { requireElement } from '@/lib/dom';
import type { Point } from '@/lib/geometry';
import { onMotionPreferenceChange, prefersReducedMotion } from '@/lib/motion';
import { cancelTimers, stagger } from '@/lib/timing';
import {
  MAX_BEND,
  crossedStrings,
  hasRungOut,
  pluckBend,
  ringingBend,
  stringPath,
  stringsLowToHigh,
} from '@/features/guitar/guitar.config';

const STRUM_STAGGER_MS = 45;
const STRUM_KEYS: ReadonlySet<string> = new Set(['Enter', ' ']);

type Vibration = {
  bend: number;
  startedAt: number;
};

class StrumGuitar extends HTMLElement {
  #teardown: AbortController | undefined;
  #instrument: SVGGElement | undefined;
  #paths: SVGPathElement[] = [];
  #frame = 0;
  #strumTimers: number[] = [];
  #swallowNextClick = false;
  readonly #vibrations = new Map<number, Vibration>();
  readonly #lastPoints = new Map<number, Point>();
  readonly #pluckedDuringPress = new Map<number, boolean>();

  connectedCallback(): void {
    this.#teardown = new AbortController();
    const { signal } = this.#teardown;
    this.#instrument = requireElement<SVGGElement>(this, '[data-guitar]');
    this.#paths = [...this.#instrument.querySelectorAll<SVGPathElement>('[data-string]')];

    this.addEventListener('pointerdown', this.#startPress, { signal });
    this.addEventListener('pointermove', this.#followPointer, { signal });
    this.addEventListener('pointerup', this.#endPress, { signal });
    this.addEventListener('pointercancel', this.#abandonPress, { signal });
    this.addEventListener('pointerleave', this.#forgetLastPoint, { signal });
    this.addEventListener('click', this.#strumUnlessDragged, { signal });
    this.addEventListener('keydown', this.#strumOnKey, { signal });
    onMotionPreferenceChange(this.#silenceIfMotionReduced, signal);
  }

  disconnectedCallback(): void {
    this.#teardown?.abort();
    this.#silence();
    this.#lastPoints.clear();
    this.#pluckedDuringPress.clear();
    this.#swallowNextClick = false;
  }

  readonly #startPress = (event: PointerEvent): void => {
    this.#pluckedDuringPress.set(event.pointerId, false);
    this.#swallowNextClick = false;
    this.#rememberPoint(event);
  };

  readonly #followPointer = (event: PointerEvent): void => {
    const { pointerId } = event;
    const from = this.#lastPoints.get(pointerId);
    const to = this.#rememberPoint(event);
    if (!from || !to) return;
    const crossed = crossedStrings(from, to);
    if (!crossed.length) return;
    if (this.#pluckedDuringPress.has(pointerId)) this.#pluckedDuringPress.set(pointerId, true);
    crossed.forEach((index) => this.#pluck(index, pluckBend(from, to)));
  };

  readonly #endPress = ({ pointerId }: PointerEvent): void => {
    this.#swallowNextClick = this.#pluckedDuringPress.get(pointerId) ?? false;
    this.#pluckedDuringPress.delete(pointerId);
    this.#lastPoints.delete(pointerId);
  };

  readonly #abandonPress = ({ pointerId }: PointerEvent): void => {
    this.#pluckedDuringPress.delete(pointerId);
    this.#lastPoints.delete(pointerId);
  };

  readonly #forgetLastPoint = ({ pointerId }: PointerEvent): void => {
    this.#lastPoints.delete(pointerId);
  };

  readonly #strumUnlessDragged = (event: MouseEvent): void => {
    const cameFromPointer = event.detail > 0;
    const endsDrag = cameFromPointer && this.#swallowNextClick;
    this.#swallowNextClick = false;
    if (!endsDrag) this.#strum();
  };

  readonly #strumOnKey = (event: KeyboardEvent): void => {
    if (!STRUM_KEYS.has(event.key)) return;
    event.preventDefault();
    if (!event.repeat) this.#strum();
  };

  #rememberPoint(event: PointerEvent): Point | undefined {
    const point = this.#instrument && toLocalPoint(this.#instrument, event);
    if (!point) {
      this.#lastPoints.delete(event.pointerId);
      return undefined;
    }
    this.#lastPoints.set(event.pointerId, point);
    return point;
  }

  readonly #silenceIfMotionReduced = (): void => {
    if (prefersReducedMotion()) this.#silence();
  };

  #strum(): void {
    if (prefersReducedMotion()) return;
    cancelTimers(this.#strumTimers);
    this.#strumTimers = stagger(stringsLowToHigh.length, STRUM_STAGGER_MS, (index) =>
      this.#pluck(index, MAX_BEND),
    );
  }

  #pluck(index: number, bend: number): void {
    if (prefersReducedMotion()) return;
    this.#vibrations.set(index, { bend, startedAt: performance.now() });
    this.#frame ||= requestAnimationFrame(this.#draw);
  }

  #silence(): void {
    cancelTimers(this.#strumTimers);
    this.#strumTimers = [];
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#vibrations.clear();
    stringsLowToHigh.forEach((string, index) => {
      this.#paths[index]?.setAttribute('d', stringPath(string));
    });
  }

  readonly #draw = (now: number): void => {
    stringsLowToHigh.forEach((string, index) => {
      const vibration = this.#vibrations.get(index);
      if (!vibration) return;
      const elapsedMs = now - vibration.startedAt;
      this.#paths[index]?.setAttribute(
        'd',
        stringPath(string, ringingBend(vibration.bend, elapsedMs)),
      );
      if (hasRungOut(vibration.bend, elapsedMs)) this.#vibrations.delete(index);
    });
    this.#frame = this.#vibrations.size ? requestAnimationFrame(this.#draw) : 0;
  };
}

function toLocalPoint(target: SVGGraphicsElement, event: PointerEvent): Point | undefined {
  const screenToLocal = target.getScreenCTM()?.inverse();
  return screenToLocal && new DOMPoint(event.clientX, event.clientY).matrixTransform(screenToLocal);
}

customElements.define('strum-guitar', StrumGuitar);
